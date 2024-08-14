echo "Installing dependencies..."
npm install

echo "Rebuilding bcrypt..."
npm uninstall bcrypt
npm install bcrypt

echo "Waiting for database to be ready..."
sleep 10

echo "Running migrations..."
npm run migration:run

echo "Migrations completed."