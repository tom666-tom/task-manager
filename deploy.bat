@echo off
kind get clusters | findstr /x tasks >nul || kind create cluster --name tasks
kubectl config use-context kind-tasks || exit /b 1
docker compose build || exit /b 1
kind load docker-image task-backend:local task-frontend:local --name tasks || exit /b 1
kubectl get secret app-secret >nul 2>&1 || kubectl create secret generic app-secret --from-literal=JWT_SECRET=local-k8s-secret-change-me
kubectl apply -f k8s || exit /b 1
kubectl rollout restart deployment backend frontend
kubectl rollout status deployment/backend --timeout=120s || exit /b 1
kubectl rollout status deployment/frontend --timeout=120s || exit /b 1
echo Deployed successfully