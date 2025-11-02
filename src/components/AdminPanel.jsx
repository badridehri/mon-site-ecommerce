import React, { useState, useEffect, useRef } from "react";
import { db } from "../firebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc
} from "firebase/firestore";

function AdminPanel() {
  const [produits, setProduits] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [image, setImage] = useState("");
  
  // Référence pour éviter les envois multiples
  const commandesEnvoyees = useRef(new Set());

  const produitsCollection = collection(db, "produits");
  const commandesCollection = collection(db, "commandes");

  // Charger produits et commandes en temps réel
  useEffect(() => {
    const unsubProduits = onSnapshot(produitsCollection, (snapshot) => {
      setProduits(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    });

    const unsubCommandes = onSnapshot(commandesCollection, (snapshot) => {
      const newCommandes = snapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      }));
      setCommandes(newCommandes);

      // Envoyer les Nouvelles commandes vers Google Sheets
      newCommandes.forEach(async (commande) => {
        // Vérifier si cette commande a déjà été envoyée
        if (!commandesEnvoyees.current.has(commande.id)) {
          try {
            console.log("🔄 Tentative d'envoi vers Google Sheets:", commande.id);
            
            const response = await fetch(
              "https://script.google.com/macros/s/AKfycbzQhkAHRHExEsWRK85NYS-rF4923kHemXdrAGW0AehnlJAE1_2ZPHwrHWbUkpkmVG3S9g/exec",
              {
                method: "POST",
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  ...commande,
                  firebaseId: commande.id // Ajouter l'ID pour tracking
                }),
              }
            );
            
            if (response.ok) {
              console.log("✅ Commande envoyée à Google Sheets :", commande.client?.nom);
              
              // Marquer comme envoyée dans Firestore
              await updateDoc(doc(db, "commandes", commande.id), {
                sentToSheets: true,
                sentAt: new Date().toISOString()
              });
              
              // Ajouter à la liste des commandes envoyées
              commandesEnvoyees.current.add(commande.id);
            } else {
              console.error("❌ Erreur HTTP:", response.status);
            }
          } catch (err) {
            console.error("❌ Erreur d'envoi vers Google Sheets :", err);
          }
        }
      });
    });

    return () => {
      unsubProduits();
      unsubCommandes();
    };
  }, []);

  // Fonction pour tester manuellement l'envoi
const unsubCommandes = onSnapshot(commandesCollection, async (snapshot) => {
  const newCommandes = snapshot.docs.map((doc) => ({
    ...doc.data(),
    id: doc.id,
  }));
  setCommandes(newCommandes);

  for (const commande of newCommandes) {
    // Si pas déjà envoyée
    if (!commande.sentToSheets && !commandesEnvoyees.current.has(commande.id)) {
      console.log("🔄 Tentative d'envoi de:", commande.id);
      
      try {
        // Format simple pour tester
        const dataToSend = {
          date: commande.date || new Date().toISOString(),
          nom: commande.client?.nom || "Inconnu",
          email: commande.client?.email || "",
          telephone: commande.client?.telephone || "",
          produits: commande.produits?.map(p => p.nom).join(", ") || "",
          total: commande.total || 0,
          firebaseId: commande.id
        };

        console.log("📤 Données envoyées:", dataToSend);

        const response = await fetch(
          "https://script.google.com/macros/s/AKfycbzQhkAHRHExEsWRK85NYS-rF4923kHemXdrAGW0AehnlJAE1_2ZPHwrHWbUkpkmVG3S9g/exec",
          {
            method: "POST",
            mode: 'no-cors', // Important pour Google Apps Script
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(dataToSend),
          }
        );

        console.log("✅ Réponse reçue");
        
        // Marquer comme envoyée
        commandesEnvoyees.current.add(commande.id);
        
      } catch (err) {
        console.error("❌ Erreur complète:", err);
      }
    }
  }
});

  const ajouterProduit = async () => {
    if (!nom || !prix || !image) return alert("Remplis tous les champs !");
    await addDoc(produitsCollection, { nom, prix, image });
    setNom("");
    setPrix("");
    setImage("");
  };

  const supprimerProduit = async (id) => {
    await deleteDoc(doc(db, "produits", id));
  };

  return (
    <div className="admin-panel">
      <h2>⚙️ Panneau d'administration</h2>

      {/* Ajout produit */}
      <section className="ajout-produit">
        <h3>Ajouter un produit</h3>
        <input
          type="text"
          placeholder="Nom du produit"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
        />
        <input
          type="text"
          placeholder="Prix (€)"
          value={prix}
          onChange={(e) => setPrix(e.target.value)}
        />
        <input
          type="text"
          placeholder="URL de l'image"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />
        <button onClick={ajouterProduit}>Ajouter</button>
      </section>

      {/* Liste des produits */}
      <section className="liste-produits">
        <h3>Produits</h3>
        {produits.map((p) => (
          <div key={p.id} className="produit-item">
            <img src={p.image} alt={p.nom} width="100" />
            <p>{p.nom}</p>
            <p>{p.prix} €</p>
            <button onClick={() => supprimerProduit(p.id)}>Supprimer</button>
          </div>
        ))}
      </section>

      {/* Liste des commandes */}
      <section className="liste-commandes">
        <h3>📦 Commandes reçues ({commandes.length})</h3>
        
        {/* Debug info */}
        <div style={{background: '#f5f5f5', padding: '10px', marginBottom: '20px'}}>
          <h4>Debug Google Sheets :</h4>
          <p>Commandes totales: {commandes.length}</p>
          <p>Commandes envoyées: {commandes.filter(c => c.sentToSheets).length}</p>
        </div>

        {commandes.length === 0 ? (
          <p>Aucune commande reçue pour l'instant.</p>
        ) : (
          commandes.map((c) => (
            <div key={c.id} className="commande-item" style={{
              border: c.sentToSheets ? '2px solid green' : '2px solid orange',
              padding: '10px',
              margin: '10px 0'
            }}>
              <h4>Client : {c.client.nom}</h4>
              <p>Email : {c.client.email}</p>
              <p>Téléphone : {c.client.telephone}</p>
              <p>Date : {c.date}</p>
              <h5>Produits :</h5>
              <ul>
                {c.produits.map((p, i) => (
                  <li key={i}>
                    {p.nom} — {p.prix} €
                  </li>
                ))}
              </ul>
              <strong>Total : {c.total} €</strong>
              
              {/* Statut d'envoi */}
              <div style={{marginTop: '10px'}}>
                <strong>Statut Google Sheets: </strong>
                {c.sentToSheets ? (
                  <span style={{color: 'green'}}>✅ Envoyée</span>
                ) : (
                  <span style={{color: 'orange'}}>⏳ En attente</span>
                )}
              </div>
              
              {/* Bouton d'envoi manuel */}
              {!c.sentToSheets && (
                <button 
                  onClick={() => testerEnvoiGoogleSheets(c.id)}
                  style={{marginTop: '10px', background: '#4CAF50', color: 'white'}}
                >
                  📨 Envoyer vers Google Sheets
                </button>
              )}
              
              <hr />
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default AdminPanel;