import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import '../styles/auth.css';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const auth = useAuth();
  
  console.log('Auth context dans Login:', auth);
  const { login: contextLogin } = auth;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('=== DÉBUT DE handleSubmit ===');
    console.log('Form data:', formData);
    
    setError('');

    try {
      console.log('1. Tentative de connexion avec:', formData.email);
      const data = await api.login(formData.email, formData.password);
      console.log('2. Réponse reçue:', data);

      if (!data || !data.token) {
        throw new Error('Aucun token reçu de l\'API');
      }

      // Mettre à jour le contexte d'authentification
      console.log('3. Mise à jour du contexte');
      const userData = data.user || { email: formData.email };
      console.log('3a. userData:', userData);
      console.log('3b. token:', data.token);
      console.log('3c. contextLogin function:', contextLogin);
      
      contextLogin(userData, data.token);
      
      console.log('4. Contexte mis à jour, navigation vers /games');
      // Redirection vers la page des parties
      navigate('/games');
      console.log('5. Navigation déclenchée');
    } catch (err) {
      console.error('=== ERREUR CAPTURÉE ===');
      console.error('Type d\'erreur:', err.constructor.name);
      console.error('Message:', err.message);
      console.error('Stack:', err.stack);
      console.error('Objet complet:', err);
      setError(err.message || 'Identifiants incorrects');
    }
    
    console.log('=== FIN DE handleSubmit ===');
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1 className="logo">CLUEDO</h1>

        <form className="auth-form" onSubmit={handleSubmit}>
          <h2>Connexion</h2>

          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Votre email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Votre mot de passe"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="validate-button">
            Se connecter
          </button>

          <div className="auth-link">
            <p>
              Pas encore de compte ? <Link to="/register">Créer un compte</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
