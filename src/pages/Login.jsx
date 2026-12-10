import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Box, Button, TextField, Typography, Paper } from '@mui/material';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <Box sx={{ bgcolor: '#0a192f', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Paper elevation={0} sx={{ bgcolor: '#112240', p: 5, borderRadius: 4, border: '1px solid #233554', width: '100%', maxWidth: 400 }}>
        <Typography variant="h5" fontWeight="bold" color="#14b8a6" textAlign="center" mb={4}>Welcome Back</Typography>
        
        {error && <Typography color="error" textAlign="center" mb={2}>{error}</Typography>}

        <form onSubmit={handleSubmit}>
          <TextField fullWidth label="Email" variant="outlined" margin="normal" required sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#0a192f', color: 'white' } }} onChange={e => setEmail(e.target.value)} />
          <TextField fullWidth label="Password" type="password" variant="outlined" margin="normal" required sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#0a192f', color: 'white' } }} onChange={e => setPassword(e.target.value)} />
          
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, bgcolor: '#14b8a6', color: 'black', py: 1.5, fontWeight: 'bold' }}>
            Login
          </Button>
        </form>
        <Typography variant="body2" sx={{ color: '#8892b0', mt: 3, textAlign: 'center' }}>
          Don't have an account? <Link to="/register" style={{ color: '#14b8a6' }}>Register</Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;