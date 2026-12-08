// Manual endpoint smoke test after MongoDB and the server are running.
const base = `http://localhost:${process.env.PORT || 5000}/api/v1`;

async function probe(path) {
  const response = await fetch(`${base}${path}`);
  console.log(`GET ${path} -> ${response.status}`);
  return response.status;
}

Promise.all([
  probe('/hubs')
]).catch(error => {
  console.error(error.message);
  process.exit(1);
});
