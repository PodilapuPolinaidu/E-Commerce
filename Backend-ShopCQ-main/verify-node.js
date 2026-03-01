async function verify() {
    const baseUrl = 'http://localhost:3000';

    try {
        console.log('Attempting login...');
        const loginResponse = await fetch(`${baseUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@example.com',
                password: 'admin123'
            })
        });

        const loginData = await loginResponse.json();

        if (!loginResponse.ok) {
            console.error('Login Failed!', loginResponse.status, loginData);
            return;
        }

        console.log('Login Success!');
        const token = loginData.token;
        console.log('Token obtained');

        console.log('Attempting to fetch dashboard...');
        const dashboardResponse = await fetch(`${baseUrl}/admin/dashboard/overview`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const dashboardData = await dashboardResponse.json();

        if (!dashboardResponse.ok) {
            console.error('Dashboard Access Failed!', dashboardResponse.status, dashboardData);
            return;
        }

        console.log('Dashboard Access Success!');
        console.log('Data:', JSON.stringify(dashboardData, null, 2));

    } catch (error) {
        console.error('Verification Error:', error.message);
    }
}

verify();
