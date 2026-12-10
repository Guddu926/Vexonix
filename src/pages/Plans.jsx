import { useEffect, useState } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Box, Typography, Button, Grid, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Plans = () => {
  const [plans, setPlans] = useState([]);
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/plans').then(({ data }) => setPlans(data)).catch(console.error);
  }, []);

  const buyPlan = async (planId) => {
    try {
      const { data } = await API.post('/plans/purchase', { planId });
      const updatedUser = { ...user, plan: data.plan };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      alert(`✅ ${data.plan} plan activated successfully!`);
      navigate('/dashboard');
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  return (
    <Box sx={{ bgcolor: '#0a192f', minHeight: '100vh', p: 4, color: 'white' }}>
      <Box sx={{ maxWidth: 'lg', mx: 'auto' }}>
        <Typography variant="h4" fontWeight="bold" textAlign="center" sx={{ color: '#14b8a6', mb: 2 }}>Choose Your Plan</Typography>
        <Typography textAlign="center" sx={{ color: '#8892b0', mb: 6 }}>Select from the available plans to start earning daily.</Typography>
        
        <Grid container spacing={4} justifyContent="center">
          {plans.map((plan) => (
            <Grid item xs={12} sm={6} md={3} key={plan._id}>
              <Paper sx={{ bgcolor: '#112240', p: 4, borderRadius: 4, border: '1px solid #233554', textAlign: 'center', transition: '0.3s', '&:hover': { borderColor: '#14b8a6', transform: 'translateY(-5px)' } }}>
                <Typography variant="h6" sx={{ color: '#14b8a6', fontWeight: 'bold' }}>{plan.name}</Typography>
                <Typography variant="h4" fontWeight="bold" sx={{ my: 2 }}>₹{plan.price.toLocaleString()}</Typography>
                <Typography variant="body2" sx={{ color: '#8892b0', mb: 3 }}>Daily ₹{plan.dailyEarning}</Typography>
                <Box sx={{ mb: 3, minHeight: '100px' }}>
                  {plan.features.map((f, i) => (
                    <Typography key={i} variant="body2" sx={{ color: '#e2e8f0', mb: 1 }}>✓ {f}</Typography>
                  ))}
                </Box>
                <Button onClick={() => buyPlan(plan._id)} variant="contained" fullWidth sx={{ bgcolor: user?.plan === plan.name ? '#4ade80' : '#14b8a6', color: 'black', fontWeight: 'bold' }}>
                  {user?.plan === plan.name ? 'Active' : 'Buy Now'}
                </Button>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default Plans;