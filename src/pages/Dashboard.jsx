import { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Box, Typography, Button, Grid, Paper } from '@mui/material';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, setUser, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTasks = async () => {
    try {
      const { data } = await API.get('/tasks');
      setTasks(data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchTasks(); }, []);

  const generateTask = async () => {
    setLoading(true);
    try {
      await API.post('/tasks/generate');
      await fetchTasks();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
    setLoading(false);
  };

  const completeTask = async (id, amount) => {
    try {
      const { data } = await API.post(`/tasks/${id}/complete`);
      // Context update wallet
      const updatedUser = { ...user, walletBalance: data.walletBalance, tasksCompleted: data.tasksCompleted };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      fetchTasks();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  return (
    <Box sx={{ bgcolor: '#0a192f', minHeight: '100vh', p: 4, color: 'white' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" sx={{ color: '#14b8a6' }}>Dashboard</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button component={Link} to="/plans" variant="contained" sx={{ bgcolor: '#14b8a6', color: 'black' }}>Buy Plans</Button>
          <Button onClick={logout} variant="outlined" color="error">Logout</Button>
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ bgcolor: '#112240', p: 3, borderRadius: 2, border: '1px solid #233554' }}>
            <Typography sx={{ color: '#8892b0' }}>Current Plan</Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ color: '#14b8a6' }}>{user?.plan}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ bgcolor: '#112240', p: 3, borderRadius: 2, border: '1px solid #233554' }}>
            <Typography sx={{ color: '#8892b0' }}>Wallet Balance</Typography>
            <Typography variant="h4" fontWeight="bold" sx={{ color: '#4ade80' }}>₹{user?.walletBalance}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ bgcolor: '#112240', p: 3, borderRadius: 2, border: '1px solid #233554' }}>
            <Typography sx={{ color: '#8892b0' }}>Tasks Done</Typography>
            <Typography variant="h4" fontWeight="bold">{user?.tasksCompleted}</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ bgcolor: '#112240', p: 4, borderRadius: 2, border: '1px solid #233554' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6">Today's Tasks</Typography>
          <Button onClick={generateTask} disabled={loading} variant="contained" sx={{ bgcolor: '#14b8a6', color: 'black' }}>
            {loading ? 'Generating...' : '+ Generate Daily Task'}
          </Button>
        </Box>
        
        {tasks.length === 0 ? <Typography color="gray">No tasks available. Generate one!</Typography> : 
          tasks.map(t => (
            <Box key={t._id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#1e293b', p: 2, mb: 2, borderRadius: 1 }}>
              <Box>
                <Typography variant="subtitle1">{t.title}</Typography>
                <Typography variant="body2" sx={{ color: '#8892b0' }}>Earn ₹{t.amount} • {t.status}</Typography>
              </Box>
              <Button 
                onClick={() => completeTask(t._id, t.amount)} 
                disabled={t.status === 'Completed'} 
                variant={t.status === 'Completed' ? 'outlined' : 'contained'} 
                sx={{ bgcolor: t.status === 'Completed' ? 'transparent' : '#14b8a6', color: t.status === 'Completed' ? 'gray' : 'black' }}
              >
                {t.status === 'Completed' ? '✓ Completed' : 'Complete Task'}
              </Button>
            </Box>
          ))
        }
      </Paper>
    </Box>
  );
};

export default Dashboard;