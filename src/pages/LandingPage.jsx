import { Link } from 'react-router-dom';
import { Box, Typography, Button, Container, Grid, Paper } from '@mui/material';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AssignmentIcon from '@mui/icons-material/Assignment';
import GroupIcon from '@mui/icons-material/Group';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const LandingPage = () => {
  return (
    <Box sx={{ bgcolor: '#0a192f', minHeight: '100vh', color: 'white' }}>
      {/* Navbar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3, borderBottom: '1px solid #233554', position: 'sticky', top: 0, bgcolor: '#0a192f', zIndex: 10 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 36, height: 36, bgcolor: '#14b8a6', borderRadius: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'black', fontWeight: 'bold' }}>V</Box>
          <Typography variant="h6" fontWeight="bold">VEXONIX</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 3, color: '#14b8a6', fontSize: '14px', fontWeight: 'bold' }}>
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
          <Link to="/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Task System</Link>
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Terms And Conditions</Link>
        </Box>
      </Box>

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'inline-block', bgcolor: 'rgba(20, 184, 166, 0.1)', color: '#14b8a6', px: 2, py: 1, borderRadius: 5, mb: 4, border: '1px solid #14b8a6' }}>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '12px', fontWeight: 'bold' }}>
                <FlashOnIcon fontSize="small" /> TASK-BASED MEMBER PLATFORM
              </Typography>
            </Box>
            <Typography variant="h3" fontWeight="bold" gutterBottom lineHeight={1.2}>
              Complete tasks.<br />
              <span style={{ color: '#14b8a6' }}>Track your progress.</span><br />
              Build your routine.
            </Typography>
            <Typography variant="body1" sx={{ color: '#8892b0', mb: 4, maxWidth: '90%' }}>
              VEXONIX brings your daily task activity, plan details and member dashboard together in one clean, professional experience.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button component={Link} to="/register" variant="contained" sx={{ bgcolor: '#14b8a6', color: 'black', fontWeight: 'bold', px: 4, py: 1.5, '&:hover': { bgcolor: '#0d9488' } }}>
                Sign Up →
              </Button>
              <Button component={Link} to="/login" variant="outlined" sx={{ color: 'white', borderColor: '#233554', px: 4, py: 1.5 }}>
                Login
              </Button>
            </Box>
          </Grid>

          {/* Right Side Card */}
          <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: 'center' }}>
            <Paper sx={{ bgcolor: '#0d2137', p: 4, borderRadius: 4, border: '1px solid #1e3a5f', width: '100%', maxWidth: 380, boxShadow: '0 0 40px rgba(20, 184, 166, 0.1)' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="caption" sx={{ color: '#8892b0', fontWeight: 'bold' }}>TODAY'S TASK OVERVIEW</Typography>
                <Typography variant="caption" sx={{ bgcolor: 'rgba(20, 184, 166, 0.2)', color: '#14b8a6', px: 1.5, py: 0.5, borderRadius: 5, fontWeight: 'bold' }}>● Active</Typography>
              </Box>
              <Typography variant="h5" fontWeight="bold" gutterBottom color="#e2e8f0">Your daily workspace</Typography>
              
              <Paper sx={{ bgcolor: '#112240', p: 2, mb: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 2, border: '1px solid #233554' }}>
                <Box sx={{ bgcolor: '#14b8a6', p: 1, borderRadius: 1, color: 'black', display: 'flex' }}><PlayArrowIcon /></Box>
                <Box><Typography variant="subtitle2" fontWeight="bold">Video Task</Typography><Typography variant="caption" sx={{ color: '#14b8a6', fontWeight: 'bold' }}>Completed</Typography></Box>
              </Paper>
              
              <Paper sx={{ bgcolor: '#112240', p: 2, mb: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 2, border: '1px solid #233554' }}>
                <Box sx={{ bgcolor: '#3b82f6', p: 1, borderRadius: 1, color: 'white', display: 'flex' }}><AssignmentIcon /></Box>
                <Box><Typography variant="subtitle2" fontWeight="bold">Daily Task</Typography><Typography variant="caption" sx={{ color: '#14b8a6', fontWeight: 'bold' }}>Available</Typography></Box>
              </Paper>
              
              <Paper sx={{ bgcolor: '#112240', p: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 2, border: '1px solid #233554' }}>
                <Box sx={{ bgcolor: '#8b5cf6', p: 1, borderRadius: 1, color: 'white', display: 'flex' }}><GroupIcon /></Box>
                <Box><Typography variant="subtitle2" fontWeight="bold">Team Activity</Typography><Typography variant="caption" sx={{ color: '#8892b0' }}>View</Typography></Box>
              </Paper>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Stats Section */}
      <Box sx={{ borderTop: '1px solid #233554', borderBottom: '1px solid #233554', py: 4, bgcolor: '#0d1b2a' }}>
        <Container maxWidth="md">
          <Grid container justifyContent="space-around" textAlign="center">
            <Grid item xs={4}><Typography variant="h5" fontWeight="bold">4</Typography><Typography variant="caption" color="#8892b0">Plans</Typography></Grid>
            <Grid item xs={4}><Typography variant="h5" fontWeight="bold">Daily</Typography><Typography variant="caption" color="#8892b0">Task Cycle</Typography></Grid>
            <Grid item xs={4}><Typography variant="h5" fontWeight="bold">24/7</Typography><Typography variant="caption" color="#8892b0">Dashboard Access</Typography></Grid>
          </Grid>
          <Grid container justifyContent="center" spacing={4} mt={3}>
            {['Clear plan information', 'Simple task workflow', 'Member dashboard', 'Responsive design'].map((text, i) => (
              <Grid item key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircleIcon sx={{ color: '#14b8a6', fontSize: 16 }} /> <Typography variant="body2" color="#e2e8f0">{text}</Typography>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features Grid Section */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Typography textAlign="center" variant="overline" sx={{ color: '#14b8a6', letterSpacing: 2, fontWeight: 'bold' }}>TASK SYSTEM</Typography>
        <Typography variant="h4" textAlign="center" fontWeight="bold" mt={1} mb={2}>A cleaner way to manage daily tasks</Typography>
        <Typography textAlign="center" color="#8892b0" mb={6} maxWidth="600px" mx="auto">
          Everything is organised around the task journey: choose a plan, check available tasks, complete eligible tasks and review your activity.
        </Typography>
        
        <Grid container spacing={3}>
          {[
            { title: 'Daily Tasks', desc: 'See your available tasks in a clear dashboard layout designed for quick daily use.', icon: <AssignmentIcon /> },
            { title: 'Track Activity', desc: 'Keep your task progress and activity organised so you can easily review your work.', icon: <FlashOnIcon /> },
            { title: 'Wallet View', desc: 'Use your member area to review wallet information and eligible credited rewards.', icon: <CheckCircleIcon /> },
            { title: 'Team Area', desc: 'Access team activity and related member information from the same account experience.', icon: <GroupIcon /> },
          ].map((feature, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Paper sx={{ bgcolor: '#0d2137', p: 4, borderRadius: 3, border: '1px solid #1e3a5f', height: '100%' }}>
                <Box sx={{ bgcolor: 'rgba(20, 184, 166, 0.1)', color: '#14b8a6', width: 48, height: 48, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
                  {feature.icon}
                </Box>
                <Typography variant="h6" fontWeight="bold" mb={1}>{feature.title}</Typography>
                <Typography variant="body2" color="#8892b0" lineHeight={1.6}>{feature.desc}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Plans Section */}
      <Box sx={{ bgcolor: '#0d1b2a', py: 10, borderTop: '1px solid #233554' }}>
        <Container maxWidth="lg">
          <Typography textAlign="center" variant="overline" sx={{ color: '#14b8a6', letterSpacing: 2, fontWeight: 'bold' }}>PLANS</Typography>
          <Typography variant="h4" fontWeight="bold" textAlign="center" gutterBottom mt={1}>Choose your task plan</Typography>
          <Typography variant="body2" textAlign="center" sx={{ color: '#8892b0', mb: 6 }}>Select from the four available VEXONIX plans and view the daily amount associated with each plan.</Typography>
          
          <Grid container spacing={3} justifyContent="center">
            {[
              { name: 'Starter', price: '₹2,000', daily: '₹65', plan: 'PLAN 01' },
              { name: 'Advance', price: '₹5,900', daily: '₹200', plan: 'PLAN 02' },
              { name: 'Professional', price: '₹17,000', daily: '₹608', plan: 'PLAN 03' },
              { name: 'Premium', price: '₹51,000', daily: '₹1,950', plan: 'PLAN 04' },
            ].map((p, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Paper sx={{ bgcolor: '#0a192f', p: 4, borderRadius: 2, border: '1px solid #233554', display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Typography variant="caption" sx={{ color: '#8892b0', fontWeight: 'bold', mb: 1 }}>{p.plan}</Typography>
                  <Typography variant="h5" fontWeight="bold" color="#e2e8f0">{p.name}</Typography>
                  <Typography variant="h4" fontWeight="bold" sx={{ color: '#14b8a6', my: 2 }}>{p.price} <span style={{ fontSize: '14px', color: '#8892b0', fontWeight: 'normal' }}>/ plan</span></Typography>
                  
                  <Typography variant="caption" sx={{ color: '#8892b0', mb: 3 }}>Daily <span style={{ color: '#14b8a6', fontWeight: 'bold', fontSize: '16px' }}>{p.daily}</span></Typography>
                  
                  <Box sx={{ flexGrow: 1, mb: 4 }}>
                    {['Daily task access', 'Member dashboard', 'Activity tracking', 'Wallet view'].map((f, j) => (
                      <Box key={j} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <CheckCircleIcon sx={{ color: '#14b8a6', fontSize: 14 }} />
                        <Typography variant="body2" color="#e2e8f0">{f}</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Button component={Link} to="/plans" variant="outlined" fullWidth sx={{ color: '#14b8a6', borderColor: '#14b8a6', '&:hover': { bgcolor: 'rgba(20, 184, 166, 0.1)' } }}>View Plan</Button>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;