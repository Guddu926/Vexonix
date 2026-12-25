import 'dotenv/config';
import { io } from 'socket.io-client';
import axios from 'axios';

const BASE_URL = 'http://localhost:5000';
const API_URL = `${BASE_URL}/api`;

// ===============================
// LOGIN (Admin ya User)
// ===============================
const login = async (email, password) => {
  const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
  return data.data.accessToken;
};

// ===============================
// MAIN TEST
// ===============================
const test = async () => {
  try {
    console.log('\n════════════════════════════════════');
    console.log('🧪 SOCKET.IO BACKEND TEST START');
    console.log('════════════════════════════════════\n');

    // 1. Login
    const adminToken = await login('erguddurajtechsunset1@gmail.com', 'Password123');
    console.log('✅ Admin logged in');

    // 2. Connect Socket
    const socket = io(BASE_URL, {
      auth: { token: adminToken },
      transports: ['websocket', 'polling'],
    });

    // 3. Listen to events
    socket.on('connect', () => {
      console.log(`🔌 Socket connected: ${socket.id}`);
    });

    socket.on('connected', (data) => {
      console.log('🎉 Server welcome:', data);
    });

    socket.on('wallet:updated', (data) => {
      console.log('💰 wallet:updated →', data);
    });

    socket.on('task:completed', (data) => {
      console.log('✅ task:completed →', data);
    });

    socket.on('notification:new', (data) => {
      console.log('🔔 notification:new →', data);
    });

    socket.on('admin:task-completed', (data) => {
      console.log('📊 admin:task-completed →', data);
    });

    socket.on('admin:withdrawal-request', (data) => {
      console.log('📥 admin:withdrawal-request →', data);
    });

    socket.on('connect_error', (err) => {
      console.error('❌ Connection error:', err.message);
    });

    // 4. Wait for connection, then trigger events
    setTimeout(async () => {
      try {
        console.log('\n📤 Triggering task complete event...');

        // Get tasks
        const tasksRes = await axios.get(`${API_URL}/tasks`, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });

        const tasks = tasksRes.data.data || [];
        console.log(`📋 Total tasks: ${tasks.length}`);

        // Find incomplete task
        const incompleteTask = tasks.find((t) => !t.isCompleted);
        if (!incompleteTask) {
          console.log('⚠️  No incomplete task found');
          socket.disconnect();
          process.exit(0);
        }

        console.log(`📝 Completing task: ${incompleteTask.title} (₹${incompleteTask.reward})`);

        // Complete task
        await axios.post(
          `${API_URL}/tasks/${incompleteTask._id}/complete`,
          {},
          { headers: { Authorization: `Bearer ${adminToken}` } }
        );

        console.log('✅ Task completion API called');

        // Wait for events
        setTimeout(() => {
          console.log('\n════════════════════════════════════');
          console.log('🧪 TEST COMPLETE');
          console.log('════════════════════════════════════');
          socket.disconnect();
          process.exit(0);
        }, 3000);
      } catch (err) {
        console.error('❌ Event trigger failed:', err.message);
        socket.disconnect();
        process.exit(1);
      }
    }, 2000);
  } catch (err) {
    console.error('❌ Test failed:', err.message);
    process.exit(1);
  }
};

test();