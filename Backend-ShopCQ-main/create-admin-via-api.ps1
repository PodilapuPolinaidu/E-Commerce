# Create Admin User via API
# This script creates an admin user using the API endpoints

$baseUrl = "http://localhost:3000"

Write-Host "Creating Admin User via API" -ForegroundColor Green
Write-Host "============================" -ForegroundColor Green

# Step 1: Register a new user
Write-Host "`nStep 1: Registering new user..." -ForegroundColor Yellow

$registerData = @{
    name = "Admin User"
    email = "admin@example.com"
    password = "admin123"
    phone = "1234567890"
}

try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -ContentType "application/json" -Body ($registerData | ConvertTo-Json)
    Write-Host "User registered successfully!" -ForegroundColor Green
    Write-Host "User ID: $($registerResponse.user.id)" -ForegroundColor Cyan
    $userId = $registerResponse.user.id
} catch {
    Write-Host "Registration failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response.StatusCode -eq 409) {
        Write-Host "User already exists, proceeding with login..." -ForegroundColor Yellow
        $userId = $null
    } else {
        exit 1
    }
}

# Step 2: Login to get token
Write-Host "`nStep 2: Logging in..." -ForegroundColor Yellow

$loginData = @{
    email = "admin@example.com"
    password = "admin123"
}

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body ($loginData | ConvertTo-Json)
    $token = $loginResponse.access_token
    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Token: $($token.Substring(0, 20))..." -ForegroundColor Cyan
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 3: Check current user role
Write-Host "`nStep 3: Checking current user role..." -ForegroundColor Yellow

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $profileResponse = Invoke-RestMethod -Uri "$baseUrl/auth/profile" -Method Get -Headers $headers
    Write-Host "Current role: $($profileResponse.role)" -ForegroundColor Cyan
    
    if ($profileResponse.role -eq "ADMIN") {
        Write-Host "User is already an admin!" -ForegroundColor Green
    } else {
        Write-Host "User is not an admin, need to promote..." -ForegroundColor Yellow
        
        # Step 4: Promote to admin (if we have the user ID)
        if ($userId) {
            Write-Host "`nStep 4: Promoting user to admin..." -ForegroundColor Yellow
            try {
                $promoteResponse = Invoke-RestMethod -Uri "$baseUrl/users/promote/$userId" -Method Patch -Headers $headers
                Write-Host "User promoted to admin successfully!" -ForegroundColor Green
            } catch {
                Write-Host "Promotion failed: $($_.Exception.Message)" -ForegroundColor Red
                Write-Host "You may need to manually update the database:" -ForegroundColor Yellow
                Write-Host "UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';" -ForegroundColor White
            }
        } else {
            Write-Host "Cannot promote user - no user ID available" -ForegroundColor Red
            Write-Host "Please manually update the database:" -ForegroundColor Yellow
            Write-Host "UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';" -ForegroundColor White
        }
    }
} catch {
    Write-Host "Failed to get profile: $($_.Exception.Message)" -ForegroundColor Red
}

# Step 5: Test admin access
Write-Host "`nStep 5: Testing admin access..." -ForegroundColor Yellow

try {
    $dashboardResponse = Invoke-RestMethod -Uri "$baseUrl/admin/dashboard/overview" -Method Get -Headers $headers
    Write-Host "Admin dashboard access successful!" -ForegroundColor Green
    Write-Host "Dashboard data: $($dashboardResponse | ConvertTo-Json -Depth 2)" -ForegroundColor Cyan
} catch {
    Write-Host "Admin dashboard access failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Summary ===" -ForegroundColor Green
Write-Host "Email: admin@example.com" -ForegroundColor White
Write-Host "Password: admin123" -ForegroundColor White
Write-Host "Token: $($token.Substring(0, 20))..." -ForegroundColor White
Write-Host "`nUse this token in your frontend Authorization header:" -ForegroundColor Yellow
Write-Host "Authorization: Bearer $token" -ForegroundColor White 