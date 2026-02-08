import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './components/Login';
import Register from './components/Register';
import Layout from './components/Layout';
import TicketList from './components/TicketList';
import CreateTicket from './components/CreateTicket';
import TicketDetail from './components/TicketDetail';
import KanbanBoard from './components/KanbanBoard';
import CreateProject from './components/CreateProject';
import ProjectList from './components/ProjectList';
import ProjectDetail from './components/ProjectDetail';
import AuthService from './services/auth.service';

// Protected Route Wrapper
const ProtectedRoute = () => {
  const user = AuthService.getCurrentUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

function App() {
  return (
    <Router>
         <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route element={<ProtectedRoute />}>
           <Route path="/dashboard" element={<Layout />}>
              <Route index element={<TicketList />} />
              <Route path="board" element={<KanbanBoard />} />
              <Route path="ticket/:id" element={<TicketDetail />} />
              <Route path="create-ticket" element={<CreateTicket />} />
              <Route path="create-project" element={<CreateProject />} />
              <Route path="projects" element={<ProjectList />} />
              <Route path="projects/:id" element={<ProjectDetail />} />
           </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

export default App;
