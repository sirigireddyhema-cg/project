"""
Initialize the database with a default admin user.
Run this script once to set up the initial admin account.
"""
from app.database import SessionLocal, engine
from app.models import Base, User
from app.auth import get_password_hash

def init_db():
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    # Create session
    db = SessionLocal()
    
    try:
        # Check if admin exists
        admin = db.query(User).filter(User.email == "admin@example.com").first()
        if not admin:
            # Create default admin
            admin = User(
                email="admin@example.com",
                password_hash=get_password_hash("admin"),
                name="System Admin",
                role="admin",
                is_approved=True
            )
            db.add(admin)
            db.commit()
            print("✓ Default admin created: admin@example.com / admin")
        else:
            print("✓ Admin user already exists")
        
        print("✓ Database initialized successfully")
        
    except Exception as e:
        print(f"✗ Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
