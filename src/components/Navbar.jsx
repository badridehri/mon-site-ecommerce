import React, { useEffect, useState } from "react";
import { db } from "../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";

function Navbar() {
  const [produits, setProduits] = useState([]);

  useEffect(() => {
    const getProduits = async () => {
      const data = await getDocs(collection(db, "produits"));
      setProduits(data.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    };
    getProduits();
  }, []);

  const ajouterPanier = (produit) => {
    let panier = JSON.parse(localStorage.getItem("panier")) || [];
    panier.push(produit);
    localStorage.setItem("panier", JSON.stringify(panier));
    alert("Produit ajouté au panier !");
  };

  return (
    <div className="Navbar">
      <h2>Liste des produits</h2>
      <div className="Produits">
        {produits.map((p) => (
          <div key={p.id} className="produit">
            <img src={p.image} alt={p.nom} width="120" />
            <h3>{p.nom}</h3>
            <p>{p.prix} €</p>
            <button onClick={() => ajouterPanier(p)}>Ajouter au panier</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Navbar;
