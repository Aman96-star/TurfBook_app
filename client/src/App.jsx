import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import TurfList from './pages/TurfList';
import TurfDetails from './pages/TurfDetails';
import MyTurfs from './pages/owner/MyTurfs';
import TurfForm from './pages/owner/TurfForm';
import BookingPage from './pages/BookingPage';
import BookingConfirmation from './pages/BookingConfirmation';
import CustomerDashboard from './pages/CustomerDashboard';
import Checkout from './pages/Checkout';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="turfs" element={<TurfList />} />
        <Route path="turfs/:id" element={<TurfDetails />} />
        <Route element={<ProtectedRoute roles={['owner']} />}>
          <Route path="owner/turfs" element={<MyTurfs />} />
          <Route path="owner/turfs/new" element={<TurfForm />} />
          <Route path="owner/turfs/:id/edit" element={<TurfForm />} />
          <Route path="owner" element={<OwnerDashboard />} />
        </Route>
        <Route element={<ProtectedRoute roles={['customer']} />}>
          <Route path="turfs/:id/book" element={<BookingPage />} />
          <Route path="bookings/:id/confirmation" element={<BookingConfirmation />} />
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="checkout/:bookingId" element={<Checkout />} />
        </Route>
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="admin" element={<AdminDashboard />} />
        </Route>
        <Route path="*" element={<p className="muted">Page not found.</p>} />
      </Route>
    </Routes>
  );
}
