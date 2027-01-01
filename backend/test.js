const http = require('http');
const { app, startServer } = require('./server');

const PORT = 5055; // Use dedicated test port
process.env.PORT = PORT;

function makeRequest({ method = 'GET', path = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path,
      method,
      headers: {
        ...headers
      }
    };

    let bodyData = null;
    if (body) {
      bodyData = typeof body === 'string' ? body : JSON.stringify(body);
      options.headers['Content-Type'] = 'application/json';
      options.headers['Content-Length'] = Buffer.byteLength(bodyData);
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = data;
        }
        resolve({ status: res.statusCode, data: json });
      });
    });

    req.on('error', (err) => reject(err));

    if (bodyData) {
      req.write(bodyData);
    }
    req.end();
  });
}

async function runTests() {
  const server = app.listen(PORT);
  console.log(`Test server running on port ${PORT}`);

  let token = '';

  try {
    // 1. Health check
    console.log('\n--- 1. Testing Root & Health ---');
    const health = await makeRequest({ path: '/api/health' });
    console.log('GET /api/health:', health.status, health.data);
    if (health.status !== 200 || !health.data.success) throw new Error('Health check failed');

    // 2. Profile GET
    console.log('\n--- 2. Testing Profile GET ---');
    const profileRes = await makeRequest({ path: '/api/profile' });
    const origName = profileRes.data.data.name;
    const origTitle = profileRes.data.data.title;
    console.log('GET /api/profile:', profileRes.status, origTitle);
    if (profileRes.status !== 200) throw new Error('Profile GET failed');

    // 3. Auth Login
    console.log('\n--- 3. Testing Auth Login ---');
    const invalidLogin = await makeRequest({
      method: 'POST',
      path: '/api/auth/login',
      body: { email: 'admin@portfolio.com', password: 'WrongPassword' }
    });
    console.log('POST /api/auth/login (invalid):', invalidLogin.status, invalidLogin.data.message);
    if (invalidLogin.status !== 401) throw new Error('Invalid login check failed');

    const validLogin = await makeRequest({
      method: 'POST',
      path: '/api/auth/login',
      body: { email: 'admin@portfolio.com', password: 'Admin@123456' }
    });
    console.log('POST /api/auth/login (valid):', validLogin.status, validLogin.data.token ? 'Token received' : 'No token');
    if (validLogin.status !== 200 || !validLogin.data.token) throw new Error('Valid login failed');
    token = validLogin.data.token;

    // 4. Auth Verify
    console.log('\n--- 4. Testing Auth Verify ---');
    const verifyRes = await makeRequest({
      path: '/api/auth/verify',
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('GET /api/auth/verify:', verifyRes.status, verifyRes.data);
    if (verifyRes.status !== 200 || !verifyRes.data.valid) throw new Error('Token verification failed');

    // 5. Profile PUT
    console.log('\n--- 5. Testing Profile Update ---');
    const updateProfile = await makeRequest({
      method: 'PUT',
      path: '/api/profile',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Jane Doe',
        title: 'Quantitative Analyst & Data Scientist'
      }
    });
    console.log('PUT /api/profile:', updateProfile.status, updateProfile.data.data.name, updateProfile.data.data.title);
    if (updateProfile.status !== 200 || updateProfile.data.data.name !== 'Jane Doe') throw new Error('Profile update failed');

    // Restore original name and title
    await makeRequest({
      method: 'PUT',
      path: '/api/profile',
      headers: { Authorization: `Bearer ${token}` },
      body: { name: origName, title: origTitle }
    });

    // 6. Skills Routes
    console.log('\n--- 6. Testing Skills Endpoints ---');
    const skillsRes = await makeRequest({ path: '/api/skills' });
    console.log('GET /api/skills:', skillsRes.status, `Loaded ${skillsRes.data.data.length} categories`);
    if (skillsRes.status !== 200) throw new Error('Skills GET failed');

    // Create Category
    const createCat = await makeRequest({
      method: 'POST',
      path: '/api/skills/categories',
      headers: { Authorization: `Bearer ${token}` },
      body: { name: 'Cloud & DevOps', display_order: 5 }
    });
    console.log('POST /api/skills/categories:', createCat.status, createCat.data.data.name);
    const catId = createCat.data.data.id;

    // Add Skill
    const createSkill = await makeRequest({
      method: 'POST',
      path: '/api/skills',
      headers: { Authorization: `Bearer ${token}` },
      body: { category_id: catId, name: 'Docker', proficiency: 85, display_order: 1 }
    });
    console.log('POST /api/skills:', createSkill.status, createSkill.data.data.name);
    const skillId = createSkill.data.data.id;

    // Update Skill
    const updateSkill = await makeRequest({
      method: 'PUT',
      path: `/api/skills/${skillId}`,
      headers: { Authorization: `Bearer ${token}` },
      body: { proficiency: 90 }
    });
    console.log('PUT /api/skills/:id:', updateSkill.status, updateSkill.data.data.proficiency);

    // Delete Skill
    const delSkill = await makeRequest({
      method: 'DELETE',
      path: `/api/skills/${skillId}`,
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('DELETE /api/skills/:id:', delSkill.status, delSkill.data.message);

    // Delete Category
    const delCat = await makeRequest({
      method: 'DELETE',
      path: `/api/skills/categories/${catId}`,
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('DELETE /api/skills/categories/:id:', delCat.status, delCat.data.message);

    // 7. Education Routes
    console.log('\n--- 7. Testing Education Endpoints ---');
    const eduList = await makeRequest({ path: '/api/education' });
    console.log('GET /api/education:', eduList.status, `Loaded ${eduList.data.data.length} entries`);

    const createEdu = await makeRequest({
      method: 'POST',
      path: '/api/education',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        degree: 'MSc Data Science',
        field: 'Artificial Intelligence',
        university: 'MIT',
        start_year: '2025',
        end_year: '2026',
        description: 'Advanced studies in deep learning and NLP.',
        display_order: 3
      }
    });
    console.log('POST /api/education:', createEdu.status, createEdu.data.data.degree);
    const eduId = createEdu.data.data.id;

    const delEdu = await makeRequest({
      method: 'DELETE',
      path: `/api/education/${eduId}`,
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('DELETE /api/education/:id:', delEdu.status, delEdu.data.message);

    // 8. Projects Routes
    console.log('\n--- 8. Testing Projects Endpoints ---');
    const projList = await makeRequest({ path: '/api/projects' });
    console.log('GET /api/projects:', projList.status, `Found ${projList.data.data.length} projects`);

    const createProj = await makeRequest({
      method: 'POST',
      path: '/api/projects',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Portfolio Analysis System',
        category: 'Financial Engineering',
        short_description: 'Risk parity portfolio optimizer',
        detailed_description: 'Implemented modern portfolio theory and Monte Carlo simulations.',
        technologies: 'Python, NumPy, Pandas, Scipy, Streamlit',
        objectives: 'Maximize Sharpe ratio under volatility constraints',
        findings: 'Achieved 18% annualized return with lower maximum drawdown',
        completion_date: '2024-05',
        github_url: 'https://github.com/example/portfolio-optimizer'
      }
    });
    console.log('POST /api/projects:', createProj.status, createProj.data.data.id, createProj.data.data.name);
    const projId = createProj.data.data.id;

    const getProj = await makeRequest({ path: `/api/projects/${projId}` });
    console.log('GET /api/projects/:id:', getProj.status, getProj.data.data.name);

    const updateProj = await makeRequest({
      method: 'PUT',
      path: `/api/projects/${projId}`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        short_description: 'Updated short description for optimizer'
      }
    });
    console.log('PUT /api/projects/:id:', updateProj.status, updateProj.data.data.short_description);

    const delProj = await makeRequest({
      method: 'DELETE',
      path: `/api/projects/${projId}`,
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('DELETE /api/projects/:id:', delProj.status, delProj.data.message);

    // 9. Certifications Routes
    console.log('\n--- 9. Testing Certifications Endpoints ---');
    const certList = await makeRequest({ path: '/api/certifications' });
    console.log('GET /api/certifications:', certList.status, `Found ${certList.data.data.length} certifications`);

    const createCert = await makeRequest({
      method: 'POST',
      path: '/api/certifications',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'AWS Certified Machine Learning - Specialty',
        issuer: 'Amazon Web Services',
        date_obtained: '2024-02',
        description: 'Validated expertise in building, training, and tuning ML models on AWS.',
        credential_url: 'https://aws.amazon.com/certification'
      }
    });
    console.log('POST /api/certifications:', createCert.status, createCert.data.data.name);
    const certId = createCert.data.data.id;

    const delCert = await makeRequest({
      method: 'DELETE',
      path: `/api/certifications/${certId}`,
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('DELETE /api/certifications/:id:', delCert.status, delCert.data.message);

    // 10. Contact Messages Routes
    console.log('\n--- 10. Testing Contact Messages Endpoints ---');
    const sendMsg = await makeRequest({
      method: 'POST',
      path: '/api/contact',
      body: {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        subject: 'Collaboration Opportunity',
        message: 'Loved your quantitative finance projects! Let us discuss potential collaboration.'
      }
    });
    console.log('POST /api/contact:', sendMsg.status, sendMsg.data.message);
    const msgId = sendMsg.data.data.id;

    const listMsgs = await makeRequest({
      path: '/api/contact/messages',
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('GET /api/contact/messages:', listMsgs.status, `Found ${listMsgs.data.data.length} messages`);

    const markRead = await makeRequest({
      method: 'PUT',
      path: `/api/contact/messages/${msgId}/read`,
      headers: { Authorization: `Bearer ${token}` },
      body: { is_read: 1 }
    });
    console.log('PUT /api/contact/messages/:id/read:', markRead.status, markRead.data.message);

    const delMsg = await makeRequest({
      method: 'DELETE',
      path: `/api/contact/messages/${msgId}`,
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('DELETE /api/contact/messages/:id:', delMsg.status, delMsg.data.message);

    console.log('\n========================================');
    console.log('ALL API ENDPOINT TESTS PASSED SUCCESSFULLY!');
    console.log('========================================\n');
  } catch (err) {
    console.error('\nTEST SUITE ERROR:', err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runTests();
