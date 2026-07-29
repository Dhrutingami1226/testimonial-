const http = require('http');

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, data: JSON.parse(data || '{}') }));
    });
    req.on('error', reject);
    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('Testing Submissions...');
  
  const sub1 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/testimonials',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    name: 'Sarah Connor',
    email: 'sarah@skynet.com',
    company: 'Resistance Inc',
    text: 'TestimonialHub is fantastic! The UI is slick and moderation is effortless.',
    rating: 5
  });
  console.log('Submission 1 Result:', sub1);

  const sub2 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/testimonials',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    name: 'Bob Vance',
    email: 'bob@vancerefrigeration.com',
    company: 'Vance Refrigeration',
    text: 'The service is okay, could be a bit faster but overall satisfied.',
    rating: 4
  });
  console.log('Submission 2 Result:', sub2);

  const sub3 = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/testimonials',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    name: 'Spam Bot',
    email: 'bot@spam.com',
    company: 'Free Crypto',
    text: 'Win casino free money right now!',
    rating: 1
  });
  console.log('Spam Submission Test Result (Should fail):', sub3);

  const list = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/testimonials?status=all',
    method: 'GET'
  });
  console.log('All Testimonials:', list.data.testimonials.map(t => ({ id: t.id, name: t.name, status: t.status, sentiment: t.sentiment })));

  if (list.data.testimonials.length > 0) {
    const idToApprove = list.data.testimonials[0].id;
    const approveRes = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: `/api/testimonials/${idToApprove}/status`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    }, { status: 'approved' });
    console.log(`Approved Testimonial #${idToApprove}:`, approveRes);
  }

  const approvedList = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/testimonials/approved',
    method: 'GET'
  });
  console.log('Approved Testimonials for Wall/Widget:', approvedList.data);
}

runTests().catch(console.error);
