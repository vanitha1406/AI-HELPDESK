async function testAPI() {
  console.log('--- Testing API Route via Fetch ---');
  try {
    const res = await fetch('http://localhost:3000/api/tickets', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({
         rollNumber: '217R1A0501',
         title: 'API Test',
         description: 'Testing if it fails',
         isSOS: false
       })
    });
    const data = await res.json();
    console.log('Status:', res.status, 'Data:', data);
  } catch (e) {
    console.error('Fetch error:', e);
  }
}

testAPI();
