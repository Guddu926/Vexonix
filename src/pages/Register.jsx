import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Box, Button, TextField, Typography, Paper } from '@mui/material';

const Register = () => {
  const [form, setForm] = useState({ sponsorId: '', sponsorName: '', name: '', phone: '', email: '', password: '' });
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const res = await register(form);
    
    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  return (
    <Box sx={{ bgcolor: '#0a192f', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Paper elevation={0} sx={{ bgcolor: '#0d2137', p: 5, borderRadius: 4, border: '1px solid #1e3a5f', width: '100%', maxWidth: 450, position: 'relative', overflow: 'hidden' }}>
        
        {/* Blue Glow Effect */}
        <Box sx={{ position: 'absolute', top: -50, left: '50%', transform: 'translateX(-50%)', width: 200, height: 200, bgcolor: 'rgba(59, 130, 246, 0.2)', filter: 'blur(80px)', borderRadius: '50%' }}></Box>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4, position: 'relative', zIndex: 1 }}>
          <Box sx={{ width: 64, height: 64, background: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)', borderRadius: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2, boxShadow: '0px 0px 20px rgba(59, 130, 246, 0.5)' }}>
            <Typography variant="h4" fontWeight="bold" color="white">V</Typography>
          </Box>
          <Typography variant="h5" fontWeight="bold" color="white" letterSpacing={2}>VEXONIX</Typography>
          <Typography variant="caption" sx={{ color: '#60a5fa', letterSpacing: 2, mt: 0.5, fontWeight: 'bold' }}>SMART TASK PLATFORM</Typography>
          <Typography variant="h6" color="white" mt={3} fontWeight="bold">Create Account</Typography>
          <Typography variant="body2" sx={{ color: '#8892b0' }}>Register now and join our platform</Typography>
        </Box>

        {error && <Typography color="error" textAlign="center" mb={2} sx={{ bgcolor: 'rgba(255,0,0,0.1)', p: 1, borderRadius: 1 }}>{error}</Typography>}

        <form onSubmit={handleSubmit} style={{ position: 'relative', zIndex: 1 }}>
          <TextField fullWidth label="Sponsor ID" required margin="normal" sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#112240', color: 'white', borderRadius: 2 } }} onChange={e => setForm({...form, sponsorId: e.target.value})} />
          <TextField fullWidth label="Sponsor Name" margin="normal" sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#112240', color: 'white', borderRadius: 2 } }} onChange={e => setForm({...form, sponsorName: e.target.value})} />
          <TextField fullWidth label="Full Name" required margin="normal" sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#112240', color: 'white', borderRadius: 2 } }} onChange={e => setForm({...form, name: e.target.value})} />
          <TextField fullWidth label="Phone Number" required margin="normal" sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#112240', color: 'white', borderRadius: 2 } }} onChange={e => setForm({...form, phone: e.target.value})} />
          <TextField fullWidth label="Email" required margin="normal" sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#112240', color: 'white', borderRadius: 2 } }} onChange={e => setForm({...form, email: e.target.value})} />
          <TextField fullWidth label="Password" type="password" required margin="normal" sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#112240', color: 'white', borderRadius: 2 } }} onChange={e => setForm({...form, password: e.target.value})} />
          
          <Button type="submit" disabled={loading} fullWidth variant="contained" sx={{ mt: 4, bgcolor: '#2563eb', '&:hover': { bgcolor: '#1d4ed8' }, py: 1.5, fontWeight: 'bold', borderRadius: 2 }}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>
        <Typography variant="body2" sx={{ color: '#8892b0', mt: 3, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          Already have an account? <Link to="/login" style={{ color: '#60a5fa', fontWeight: 'bold' }}>Login</Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Register;