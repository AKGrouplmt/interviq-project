
from getpass import getpass
from datetime import datetime, timezone

from pymongo.errors import DuplicateKeyError

from app.database.connection import (
    users_collection,
    connect_to_mongodb
)
from app.core.security import hash_password


def main():

    connect_to_mongodb()

    print("\nINTERVIQ - Create Administrator\n")

    name = input("Admin name: ").strip()
    email = input("Admin email: ").strip().lower()

    password = getpass("Admin password (minimum 8 characters): ")
    confirm_password = getpass("Confirm password: ")

    if len(name) < 2:
        print("Name must contain at least 2 characters.")
        return

    if len(password) < 8 or len(password) > 128:
        print("Password must contain 8 to 128 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    if users_collection.find_one({"email": email}):
        print("An account with this email already exists.")
        return

    admin = {
        "name": name,
        "email": email,
        "password": hash_password(password),
        "role": "admin",
        "is_active": True,
        "created_at": datetime.now(timezone.utc)
    }

    try:
        users_collection.insert_one(admin)
        print("\nAdministrator created successfully!")
    except DuplicateKeyError:
        print("This email is already registered.")
    finally:
        from app.database.connection import close_mongodb_connection
        close_mongodb_connection()


if __name__ == "__main__":
    main()
