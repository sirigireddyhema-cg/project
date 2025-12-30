"""
Update admin password to use SHA256 hashing
"""
from app.database import SessionLocal
from app.models import User
from app.auth import get_password_hash

def update_admin_password():
    db = SessionLocal()
    try:
        # Find admin user
        admin = db.query(User).filter(User.email == "admin@example.com").first()
        
        if admin:
            # Update password with new SHA256 hash
            new_hash = get_password_hash("admin")
            admin.password_hash = new_hash
            db.commit()
            print(f"✓ Admin password updated successfully")
            print(f"  Email: {admin.email}")
            print(f"  New hash: {new_hash[:30]}...")
        else:
            print("✗ Admin user not found")
    except Exception as e:
        print(f"✗ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    update_admin_password()
