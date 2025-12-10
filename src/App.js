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
    <div className="min-vh-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <header className="text-white text-center py-5" style={{ background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(10px)' }}>
        <h1 className="display-3 fw-bold mb-2" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}> Gestion de Campus</h1>
        <p className="lead fs-4">Système de Réservation Moderne</p>
      </header>

      <nav className="py-3 mb-4" style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <div className="container">
          <div className="d-flex justify-content-center gap-3">
            <button
              className={`btn px-5 py-3 rounded-pill fw-semibold ${activeTab === 'chambres' ? 'btn-primary shadow-lg' : 'btn-outline-primary'}`}
              onClick={() => setActiveTab('chambres')}
              style={{ minWidth: '180px', transform: activeTab === 'chambres' ? 'scale(1.05)' : 'scale(1)', transition: 'all 0.3s' }}
            >
               Chambres
            </button>
            <button
              className={`btn px-5 py-3 rounded-pill fw-semibold ${activeTab === 'clients' ? 'btn-info shadow-lg text-white' : 'btn-outline-info'}`}
              onClick={() => setActiveTab('clients')}
              style={{ minWidth: '180px', transform: activeTab === 'clients' ? 'scale(1.05)' : 'scale(1)', transition: 'all 0.3s' }}
            >
               Clients
            </button>
            <button
              className={`btn px-5 py-3 rounded-pill fw-semibold ${activeTab === 'reservations' ? 'btn-warning shadow-lg' : 'btn-outline-warning'}`}
              onClick={() => setActiveTab('reservations')}
              style={{ minWidth: '180px', transform: activeTab === 'reservations' ? 'scale(1.05)' : 'scale(1)', transition: 'all 0.3s' }}
            >
               Réservations
            </button>
          </div>
        </div>
      </nav>

      <div className="container my-5 pb-5">
        {activeTab === 'chambres' && <ChambresTab data={chambres} refresh={loadAll} />}
        {activeTab === 'clients' && <ClientsTab data={clients} refresh={loadAll} />}
        {activeTab === 'reservations' && <ReservationsTab data={reservations} clients={clients} chambres={chambres} refresh={loadAll} />}
      </div>
    </div>
  );
}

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
        <div className="card border-0 shadow-lg" style={{ borderRadius: '20px', background: 'rgba(255,255,255,0.95)' }}>
          <div className="card-header text-white text-center position-relative border-0" style={{
            background: isEdit ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            borderRadius: '20px 20px 0 0',
            padding: '20px'
          }}>
            <h4 className="mb-0 fw-bold">{isEdit ? `✏️ Modification Chambre #${form.chambre_id}` : "➕ Nouvelle Chambre"}</h4>
            {isEdit && <button className="btn btn-sm btn-light position-absolute end-0 top-50 translate-middle-y me-3 rounded-pill px-3" onClick={cancel}>✖️ Annuler</button>}
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Numéro de chambre</label>
                <input className="form-control form-control-lg border-2" placeholder="Ex: 101" value={form.numero} required onChange={e => setForm({...form, numero: e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Type de chambre</label>
                <select className="form-select form-select-lg border-2" value={form.type_chambre} onChange={e => setForm({...form, type_chambre: e.target.value})} style={{ borderRadius: '10px' }}>
                  <option>simple</option>
                  <option>double</option>
                  <option>triple</option>
                  <option>réunion</option>
                  <option>événement</option>
                  <option>studio</option>
                </select>
              </div>
              <div className="row mb-3">
                <div className="col-6">
                  <label className="form-label fw-semibold text-secondary">Capacité</label>
                  <input className="form-control form-control-lg border-2" type="number" placeholder="Capacité" value={form.capacite} required onChange={e => setForm({...form, capacite: +e.target.value})} style={{ borderRadius: '10px' }} />
                </div>
                <div className="col-6">
                  <label className="form-label fw-semibold text-secondary">Prix/jour (€)</label>
                  <input className="form-control form-control-lg border-2" type="number" placeholder="prix par jour" value={form.prix_par_jour} required onChange={e => setForm({...form, prix_par_jour: +e.target.value})} style={{ borderRadius: '10px' }} />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Équipements</label>
                <input className="form-control form-control-lg border-2" placeholder="Ex: WiFi, TV, Climatisation" value={form.equipements} onChange={e => setForm({...form, equipements: e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Description</label>
                <textarea className="form-control border-2" rows="3" placeholder="Description de la chambre" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ borderRadius: '10px' }}></textarea>
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold text-secondary">Statut</label>
                <select className="form-select form-select-lg border-2" value={form.status} onChange={e => setForm({...form, status: e.target.value})} style={{ borderRadius: '10px' }}>
                  <option>disponible</option><option>occupée</option><option>maintenance</option>
                </select>
              </div>
              <button type="submit" className={`btn btn-lg w-100 fw-bold shadow ${isEdit ? 'btn-warning' : 'btn-success'}`} style={{ borderRadius: '15px', padding: '15px' }}>
                {isEdit ? " Enregistrer les modifications" : "➕ Ajouter la chambre"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card border-0 shadow-lg" style={{ borderRadius: '20px', background: 'rgba(255,255,255,0.95)' }}>
          <div className="card-header text-white border-0" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '20px 20px 0 0',
            padding: '20px'
          }}>
            <h4 className="mb-0 fw-bold"> Liste des Chambres ({data.length})</h4>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3">Numéro</th>
                    <th className="py-3">Type</th>
                    <th className="py-3">Prix</th>
                    <th className="py-3">Statut</th>
                    <th className="py-3">Équipements</th>
                    <th className="py-3">Description</th>
                    <th className="py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(c => (
                    <tr key={c.chambre_id} style={{ transition: 'all 0.3s' }}>
                      <td className="py-3 px-4 fw-bold text-primary">{c.chambre_id}</td>
                      <td className="py-3 fw-semibold">{c.numero}</td>
                      <td className="py-3"><span className="badge bg-secondary">{c.type_chambre}</span></td>
                      <td className="py-3 fw-bold text-success">{c.prix_par_jour}€</td>
                      <td className="py-3">
                        <span className={`badge rounded-pill px-3 ${c.status==='disponible'?'bg-success':c.status==='occupée'?'bg-danger':'bg-warning'}`}>
                          {c.status==='disponible'?'✓':'✗'} {c.status}
                        </span>
                      </td>
                      <td className="py-3"><small className="text-muted">{c.equipements || '—'}</small></td>
                      <td className="py-3"><small className="text-muted">{c.description || '—'}</small></td>
                      <td className="py-3 text-center">
                        <button className="btn btn-sm btn-warning me-2 rounded-pill px-3" onClick={() => edit(c)}>✏️</button>
                        <button className="btn btn-sm btn-danger rounded-pill px-3" onClick={() => remove(c.chambre_id)}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ClientsTab = ({ data, refresh }) => {
  const [form, setForm] = useState({ client_id: 0, nom: "", email: "", telephone: "", type_client: "type_client", organisation: "" });
  const [isEdit, setIsEdit] = useState(false);

  const edit = (cl) => {
    setForm(cl);
    setIsEdit(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancel = () => {
    setForm({ client_id: 0, nom: "", email: "", telephone: "", type_client: "type_client", organisation: "" });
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
        <div className="card border-0 shadow-lg" style={{ borderRadius: '20px', background: 'rgba(255,255,255,0.95)' }}>
          <div className="card-header text-white text-center position-relative border-0" style={{
            background: isEdit ? 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' : 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
            borderRadius: '20px 20px 0 0',
            padding: '20px'
          }}>
            <h4 className="mb-0 fw-bold">{isEdit ? ` Modification Client #${form.client_id}` : "➕ Nouveau Client"}</h4>
            {isEdit && <button className="btn btn-sm btn-light position-absolute end-0 top-50 translate-middle-y me-3 rounded-pill px-3" onClick={cancel}>✖️ Annuler</button>}
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Nom complet</label>
                <input className="form-control form-control-lg border-2" placeholder="Entrez le nom" value={form.nom} required onChange={e => setForm({...form, nom: e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Email</label>
                <input className="form-control form-control-lg border-2" type="email" placeholder="exemple@email.com" value={form.email} required onChange={e => setForm({...form, email: e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Téléphone</label>
                <input className="form-control form-control-lg border-2" placeholder="Entrez le numero de telephone" value={form.telephone} onChange={e => setForm({...form, telephone: e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Organisation</label>
                <input className="form-control form-control-lg border-2" placeholder="Entrez l'organisation" value={form.organisation} onChange={e => setForm({...form, organisation: e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold text-secondary">Type de client</label>
                <select className="form-select form-select-lg border-2" value={form.type_client} onChange={e => setForm({...form, type_client: e.target.value})} style={{ borderRadius: '10px' }}>
                  <option>type_client</option>
                  <option>étudiant</option>
                  <option>entreprise</option>
                  <option>invite</option>
                  <option>staff</option>
                  <option>organisateur</option>
                </select>
              </div>
              <button type="submit" className={`btn btn-lg w-100 fw-bold shadow ${isEdit ? 'btn-warning' : 'btn-info text-white'}`} style={{ borderRadius: '15px', padding: '15px' }}>
                {isEdit ? " Enregistrer" : "➕ Ajouter Client"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card border-0 shadow-lg" style={{ borderRadius: '20px', background: 'rgba(255,255,255,0.95)' }}>
          <div className="card-header text-white border-0" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '20px 20px 0 0',
            padding: '20px'
          }}>
            <h4 className="mb-0 fw-bold">👥 Liste des Clients ({data.length})</h4>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3">Nom</th>
                    <th className="py-3">Email</th>
                    <th className="py-3">Téléphone</th>
                    <th className="py-3">Type</th>
                    <th className="py-3">Organisation</th>
                    <th className="py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(c => (
                    <tr key={c.client_id}>
                      <td className="py-3 px-4 fw-bold text-primary">{c.client_id}</td>
                      <td className="py-3 fw-semibold">{c.nom}</td>
                      <td className="py-3 text-muted">{c.email}</td>
                      <td className="py-3">{c.telephone || '—'}</td>
                      <td className="py-3"><span className="badge bg-info text-white">{c.type_client}</span></td>
                      <td className="py-3 text-muted">{c.organisation || '—'}</td>
                      <td className="py-3 text-center">
                        <button className="btn btn-sm btn-warning me-2 rounded-pill px-3" onClick={() => edit(c)}>✏️</button>
                        <button className="btn btn-sm btn-danger rounded-pill px-3" onClick={() => remove(c.client_id)}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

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
        <div className="card border-0 shadow-lg" style={{ borderRadius: '20px', background: 'rgba(255,255,255,0.95)' }}>
          <div className="card-header text-dark text-center position-relative border-0" style={{
            background: isEdit ? 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' : 'linear-gradient(135deg, #ffd89b 0%, #19547b 100%)',
            borderRadius: '20px 20px 0 0',
            padding: '20px'
          }}>
            <h4 className="mb-0 fw-bold text-white">{isEdit ? ` Modification #${form.reservation_id}` : "➕ Nouvelle Réservation"}</h4>
            {isEdit && <button className="btn btn-sm btn-light position-absolute end-0 top-50 translate-middle-y me-3 rounded-pill px-3" onClick={cancel}>✖️</button>}
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Date de début</label>
                <input type="date" className="form-control form-control-lg border-2" value={form.dateDebut} required onChange={e => setForm({...form, dateDebut: e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Date de fin</label>
                <input type="date" className="form-control form-control-lg border-2" value={form.dateFin} required onChange={e => setForm({...form, dateFin: e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Total (€)</label>
                <input type="number" className="form-control form-control-lg border-2" placeholder="Montant" value={form.total} onChange={e => setForm({...form, total: +e.target.value})} style={{ borderRadius: '10px' }} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary">Client</label>
                <select className="form-select form-select-lg border-2" value={form.clientId} required onChange={e => setForm({...form, clientId: +e.target.value})} style={{ borderRadius: '10px' }}>
                  <option value="">Choisir client</option>
                  {clients.map(c => <option key={c.client_id} value={c.client_id}>{c.nom}</option>)}
                </select>
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold text-secondary">Chambre</label>
                <select className="form-select form-select-lg border-2" value={form.chambreId} required onChange={e => setForm({...form, chambreId: +e.target.value})} style={{ borderRadius: '10px' }}>
                  <option value="">Choisir chambre</option>
                  {chambres.map(ch => <option key={ch.chambre_id} value={ch.chambre_id}>{ch.numero}</option>)}
                </select>
              </div>
               {/* Sélecteur : Statut de la réservation (confirmée/terminée/annulée) */}
                <div className="mb-4">
                  <label className="form-label fw-semibold text-secondary">Statut</label>
                  <select className="form-select form-select-lg border-2" value={form.status} onChange={e => setForm({...form, status: e.target.value})} style={{ borderRadius: '10px' }}>
                    <option>confirmée</option>
                    <option>terminée</option>
                    <option>annulée</option>
                  </select>
                </div>
              <button type="submit" className={`btn btn-lg w-100 fw-bold shadow ${isEdit ? 'btn-warning' : 'btn-success'}`} style={{ borderRadius: '15px', padding: '15px' }}>
                {isEdit ? " Enregistrer" : "➕ Créer"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card border-0 shadow-lg" style={{ borderRadius: '20px', background: 'rgba(255,255,255,0.95)' }}>
          <div className="card-header text-white border-0" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '20px 20px 0 0',
            padding: '20px'
          }}>
            <h4 className="mb-0 fw-bold"> Réservations ({data.length})</h4>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3">Début</th>
                    <th className="py-3">Fin</th>
                    <th className="py-3">Total</th>
                    <th className="py-3">Statut</th>
                    <th className="py-3">Client</th>
                    <th className="py-3">Chambre</th>
                    <th className="py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(r => (
                    <tr key={r.reservation_id}>
                      <td className="py-3 px-4 fw-bold text-primary">{r.reservation_id}</td>
                      <td className="py-3">{r.dateDebut}</td>
                      <td className="py-3">{r.dateFin}</td>
                      <td className="py-3 fw-bold text-success">{r.total}€</td>
                      <td className="py-3">
                        <span className={`badge rounded-pill px-3 ${r.status==='confirmée'?'bg-success':'bg-warning text-dark'}`}>
                          {r.status==='confirmée'?'✓':''} {r.status}
                        </span>
                      </td>
                      <td className="py-3 text-muted">{r.clientId}</td>
                      <td className="py-3 text-muted">{r.chambreId}</td>
                      <td className="py-3 text-center">
                        <button className="btn btn-sm btn-warning me-2 rounded-pill px-3" onClick={() => edit(r)}>✏️</button>
                        <button className="btn btn-sm btn-danger rounded-pill px-3" onClick={() => remove(r.reservation_id)}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;