import { useAuth } from "../context/AuthContext";

export default function MyProfilePage() {
  const { user } = useAuth();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>Your account and role details</p>
        </div>
      </div>

      <div className="card">
        <div className="form-grid">
          <div><strong>Email:</strong> {user?.email}</div>
          <div><strong>Role:</strong> {user?.role}</div>
          <div><strong>User ID:</strong> {user?.id}</div>
        </div>
      </div>
    </div>
  );
}
