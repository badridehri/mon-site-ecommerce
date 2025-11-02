import React, { useState, useEffect } from "react";
import { db } from "../firebaseConfig";
import { collection, addDoc } from "firebase/firestore";

function Panier() {
  const [panier, setPanier] = useState([]);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");

  useEffect(() => {
    const storedPanier = JSON.parse(localStorage.getItem("panier")) || [];
    setPanier(storedPanier);
  }, []);

  const total = panier.reduce((acc, p) => acc + parseFloat(p.prix), 0);

  const validerCommande = async () => {
    if (!nom || !email || !telephone) {
      alert("Remplis toutes les informations !");
      return;
    }

    if (panier.length === 0) {
      alert("Ton panier est vide !");
      return;
    }

    const commande = {
      client: {
        nom,
        email,
        telephone,
      },
      produits: panier,
      total,
      date: new Date().toLocaleString(),
    };

    try {
      await addDoc(collection(db, "commandes"), commande);
      alert("Commande validée avec succès ✅");
      localStorage.removeItem("panier");
      setPanier([]);
      setNom("");
      setEmail("");
      setTelephone("");
    } catch (error) {
      console.error("Erreur en enregistrant la commande :", error);
      alert("Erreur, réessaye plus tard ❌");
    }
  };

  return (
    <div className="Panier">
      <h2>🛒 Panier</h2>

      {panier.length === 0 ? (
        <p>Ton panier est vide.</p>
      ) : (
        <>
          <div className="liste-panier">
            {panier.map((p, i) => (
              <div key={i} className="produit">
                <img src={p.image} alt={p.nom} width="100" />
                <h4>{p.nom}</h4>
                <p>{p.prix} €</p>
              </div>
            ))}
          </div>

          <h3>Total : {total} €</h3>

          <div className="form-commande">
            <input
              type="text"
              placeholder="Nom complet"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="tel"
              placeholder="Téléphone"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />

            <button onClick={validerCommande}>✅ Valider la commande</button>
          </div>
        </>
      )}
    </div>
  );
}

export default Panier;
