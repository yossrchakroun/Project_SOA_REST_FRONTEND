import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

const API = "/ProjectSOA_Final4/api";

function App() {
  const [activeTab, setActiveTab] = useState('chambres');
  const [chambres, setChambres] = useState([]);
  const [clients, setClients] = useState([]);
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [chRes, clRes, resRes] = await Promise.all([
        axios.get(`${API}/chambres/ListCH`),
        axios.get(`${API}/clients`),
        axios.get(`${API}/Reservations`)
      ]);
      setChambres(chRes.data);
      setClients(clRes.data);
      setReservations(resRes.data);
    } catch (err) {
      alert("Backend non accessible. Vérifie le proxy dans package.json");
    }
  };

  return (
    <div className="min-vh-100 bg-light">
      <header className="bg-primary text-white text-center py-5 shadow">
        <h1 className="display-4 fw-bold">Gestion de Campus</h1>
        <p className="lead">Système de Réservation Complet</p>
      </header>

      <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow sticky-top">
        <div className="container">
          <div className="navbar-nav mx-auto gap-4">
            <button className={`nav-link btn ${activeTab === 'chambres' ? 'btn-primary' : 'btn-outline-primary'} px-5 py-3 rounded-pill`}
                    onClick={() => setActiveTab('chambres')}>Chambres</button>
            <button className={`nav-link btn ${activeTab === 'clients' ? 'btn-primary' : 'btn-outline-primary'} px-5 py-3 rounded-pill`}
                    onClick={() => setActiveTab('clients')}>Clients</button>
            <button className={`nav-link btn ${activeTab === 'reservations' ? 'btn-primary' : 'btn-outline-primary'} px-5 py-3 rounded-pill`}
                    onClick={() => setActiveTab('reservations')}>Réservations</button>
          </div>
        </div>
      </nav>

      <div className="container my-5">
        {activeTab === 'chambres' && <ChambresTab data={chambres} refresh={loadAll} />}
        {activeTab === 'clients' && <ClientsTab data={clients} refresh={loadAll} />}
        {activeTab === 'reservations' && <ReservationsTab data={reservations} clients={clients} chambres={chambres} refresh={loadAll} />}
      </div>
    </div>
  );
}

// CHAMBRES
const ChambresTab = ({ data, refresh }) => {
  const [form, setForm] = useState({ chambre_id: 0, numero: "", type_chambre: "simple", capacite: "", prix_par_jour: "", equipements: "", status: "disponible", description: "" });
  const [isEdit, setIsEdit] = useState(false);

  const edit = (ch) => {
    setForm({
      chambre_id: ch.chambre_id,
      numero: ch.numero,
      type_chambre: ch.type_chambre,
      capacite: ch.capacite,
      prix_par_jour: ch.prix_par_jour,
      equipements: ch.equipements || "",

      status: ch.status,
      description: ch.description || ""
    });
    setIsEdit(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancel = () => {
    setForm({ chambre_id: 0, numero: "", type_chambre: "simple", capacite: "", prix_par_jour: "", equipements: "", status: "disponible", description: "" });
    setIsEdit(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit) {
      // ENVOIE L'ID + TOUS LES CHAMPS → LE BACKEND RECONNAÎT ET FAIT UPDATE
      await axios.put(`${API}/chambres/modifyCH`, form);
      alert("Chambre modifiée avec succès !");
    } else {
      await axios.post(`${API}/chambres/addCH`, form);
      alert("Chambre ajoutée !");
    }
    cancel();
    refresh();
  };

  const remove = async (id) => {
    if (window.confirm("Supprimer cette chambre ?")) {
      await axios.delete(`${API}/chambres/delete/${id}`);
      refresh();
    }
  };

  return (
    <div className="row g-4">
      <div className="col-lg-5">
        <div className="card shadow-lg border-0">
          <div className="card-header bg-success text-white text-center position-relative">
            <h4>{isEdit ? `Modification Chambre #${form.chambre_id}` : "Nouvelle Chambre"}</h4>
            {isEdit && <button className="btn btn-sm btn-secondary position-absolute end-0 top-50 translate-middle-y me-3" onClick={cancel}>Annuler</button>}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <input className="form-control mb-3" placeholder="Numéro" value={form.numero} required onChange={e => setForm({...form, numero: e.target.value})} />
              <select className="form-select mb-3" value={form.type_chambre} onChange={e => setForm({...form, type_chambre: e.target.value})}>
                <option>simple</option>
                <option>double</option>
                <option>triple</option>
                <option>réunion</option>
                <option>événement</option>
                <option>studio</option>
              </select>
              <input className="form-control mb-3" type="number" placeholder="Capacité" value={form.capacite} required onChange={e => setForm({...form, capacite: +e.target.value})} />
              <input className="form-control mb-3" type="number" placeholder="Prix/jour" value={form.prix_par_jour} required onChange={e => setForm({...form, prix_par_jour: +e.target.value})} />
              <input className="form-control mb-3" placeholder="Équipements" value={form.equipements} onChange={e => setForm({...form, equipements: e.target.value})} />
              <textarea className="form-control mb-3" placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})}></textarea>
              <select className="form-select mb-3" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                <option>disponible</option><option>occupée</option><option>maintenance</option>
              </select>
              <button type="submit" className={`btn btn-lg w-100 ${isEdit ? 'btn-warning' : 'btn-success'}`}>
                {isEdit ? "Enregistrer" : "Ajouter"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card shadow-lg border-0">
          <div className="card-header bg-primary text-white"><h4>Liste des Chambres</h4></div>
          <div className="card-body table-responsive">
            <table className="table table-hover">
              <thead className="table-dark">
                <tr><th>ID</th><th>Numéro</th><th>Type</th><th>Prix</th><th>Statut</th><th>Équipements</th><th>Description</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {data.map(c => (
                  <tr key={c.chambre_id}>
                    <td>{c.chambre_id}</td>
                    <td>{c.numero}</td>
                    <td>{c.type_chambre}</td>
                    <td>{c.prix_par_jour}€</td>
                    <td><span className={`badge ${c.status==='disponible'?'bg-success':'bg-danger'}`}>{c.status}</span></td>
                    <td><small>{c.equipements}</small></td>
                    <td><small>{c.description || '—'}</small></td>
                    <td>
                      <button className="btn btn-warning btn-sm me-2" onClick={() => edit(c)}>Modifier</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(c.chambre_id)}>Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// CLIENTS - MODIFIER PARFAIT
const ClientsTab = ({ data, refresh }) => {
  const [form, setForm] = useState({ client_id: 0, nom: "", email: "", telephone: "", type_client: "particulier", organisation: "" });
  const [isEdit, setIsEdit] = useState(false);

  const edit = (cl) => {
    setForm(cl);
    setIsEdit(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancel = () => {
    setForm({ client_id: 0, nom: "", email: "", telephone: "", type_client: "particulier", organisation: "" });
    setIsEdit(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit) {
      await axios.put(`${API}/clients/modifCLT`, form);
      alert("Client modifié !");
    } else {
      await axios.post(`${API}/clients/ajoutCLT`, form);
      alert("Client ajouté !");
    }
    cancel();
    refresh();
  };

  const remove = async (id) => {
    if (window.confirm("Supprimer ce client ?")) {
      await axios.delete(`${API}/clients/deleteCLT/${id}`);
      refresh();
    }
  };

  return (
    <div className="row g-4">
      <div className="col-lg-5">
        <div className="card shadow-lg border-0">
          <div className="card-header bg-info text-white text-center position-relative">
            <h4>{isEdit ? `Modification Client #${form.client_id}` : "Nouveau Client"}</h4>
            {isEdit && <button className="btn btn-sm btn-secondary position-absolute end-0 top-50 translate-middle-y me-3" onClick={cancel}>Annuler</button>}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <input className="form-control mb-3" placeholder="Nom" value={form.nom} required onChange={e => setForm({...form, nom: e.target.value})} />
              <input className="form-control mb-3" type="email" placeholder="Email" value={form.email} required onChange={e => setForm({...form, email: e.target.value})} />
              <input className="form-control mb-3" placeholder="Téléphone" value={form.telephone} onChange={e => setForm({...form, telephone: e.target.value})} />
              <input className="form-control mb-3" placeholder="Organisation" value={form.organisation} onChange={e => setForm({...form, organisation: e.target.value})} />
              <select className="form-select mb-3" value={form.type_client} onChange={e => setForm({...form, type_client: e.target.value})}>
                <option>particulier</option><option>étudiant</option><option>entreprise</option>
              </select>
              <button type="submit" className={`btn btn-lg w-100 ${isEdit ? 'btn-warning text-dark' : 'btn-info text-white'}`}>
                {isEdit ? "Enregistrer" : "Ajouter Client"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card shadow-lg border-0">
          <div className="card-header bg-info text-white"><h4>Liste des Clients</h4></div>
          <div className="card-body table-responsive">
            <table className="table table-hover">
              <thead className="table-dark">
                <tr><th>ID</th><th>Nom</th><th>Email</th><th>Téléphone</th><th>Type</th><th>Organisation</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {data.map(c => (
                  <tr key={c.client_id}>
                    <td>{c.client_id}</td>
                    <td>{c.nom}</td>
                    <td>{c.email}</td>
                    <td>{c.telephone || '—'}</td>
                    <td>{c.type_client}</td>
                    <td>{c.organisation || '—'}</td>
                    <td>
                      <button className="btn btn-warning btn-sm me-2" onClick={() => edit(c)}>Modifier</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(c.client_id)}>Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// RÉSERVATIONS - MODIFIER PARFAIT
const ReservationsTab = ({ data, clients, chambres, refresh }) => {
  const [form, setForm] = useState({ reservation_id: 0, dateDebut: "", dateFin: "", total: "", status: "confirmée", clientId: "", chambreId: "" });
  const [isEdit, setIsEdit] = useState(false);

  const edit = (r) => {
    setForm({ ...r, clientId: r.clientId, chambreId: r.chambreId });
    setIsEdit(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancel = () => {
    setForm({ reservation_id: 0, dateDebut: "", dateFin: "", total: "", status: "confirmée", clientId: "", chambreId: "" });
    setIsEdit(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEdit) {
      await axios.put(`${API}/Reservations/ModifyRes`, form);
      alert("Réservation modifiée !");
    } else {
      await axios.post(`${API}/Reservations/addRes`, form);
      alert("Réservation créée !");
    }
    cancel();
    refresh();
  };

  const remove = async (id) => {
    if (window.confirm("Supprimer cette réservation ?")) {
      await axios.delete(`${API}/Reservations/deleteRes/${id}`);
      refresh();
    }
  };

  return (
    <div className="row g-4">
      <div className="col-lg-5">
        <div className="card shadow-lg border-0">
          <div className="card-header bg-warning text-dark text-center position-relative">
            <h4>{isEdit ? `Modification Réservation #${form.reservation_id}` : "Nouvelle Réservation"}</h4>
            {isEdit && <button className="btn btn-sm btn-secondary position-absolute end-0 top-50 translate-middle-y me-3" onClick={cancel}>Annuler</button>}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <input type="date" className="form-control mb-3" value={form.dateDebut} required onChange={e => setForm({...form, dateDebut: e.target.value})} />
              <input type="date" className="form-control mb-3" value={form.dateFin} required onChange={e => setForm({...form, dateFin: e.target.value})} />
              <input type="number" className="form-control mb-3" placeholder="Total (€)" value={form.total} onChange={e => setForm({...form, total: +e.target.value})} />
              <select className="form-select mb-3" value={form.clientId} required onChange={e => setForm({...form, clientId: +e.target.value})}>
                <option value="">Choisir client</option>
                {clients.map(c => <option key={c.client_id} value={c.client_id}>{c.nom}</option>)}
              </select>
              <select className="form-select mb-3" value={form.chambreId} required onChange={e => setForm({...form, chambreId: +e.target.value})}>
                <option value="">Choisir chambre</option>
                {chambres.map(ch => <option key={ch.chambre_id} value={ch.chambre_id}>{ch.numero}</option>)}
              </select>
              <button type="submit" className={`btn btn-lg w-100 ${isEdit ? 'btn-warning text-dark' : 'btn-success'}`}>
                {isEdit ? "Enregistrer" : "Créer Réservation"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card shadow-lg border-0">
          <div className="card-header bg-warning text-dark"><h4>Liste des Réservations</h4></div>
          <div className="card-body table-responsive">
            <table className="table table-hover">
              <thead className="table-dark">
                <tr><th>ID</th><th>Début</th><th>Fin</th><th>Total</th><th>Statut</th><th>Client ID</th><th>Chambre ID</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {data.map(r => (
                  <tr key={r.reservation_id}>
                    <td>{r.reservation_id}</td>
                    <td>{r.dateDebut}</td>
                    <td>{r.dateFin}</td>
                    <td>{r.total}€</td>
                    <td><span className={`badge ${r.status==='confirmée'?'bg-success':'bg-warning'}`}>{r.status}</span></td>
                    <td>{r.clientId}</td>
                    <td>{r.chambreId}</td>
                    <td>
                      <button className="btn btn-warning btn-sm me-2" onClick={() => edit(r)}>Modifier</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(r.reservation_id)}>Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;