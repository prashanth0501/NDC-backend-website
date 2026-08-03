fetch("http://localhost:5001/api/auth/profile", { method: "PUT" })
  .then(res => res.text().then(text => console.log(res.status, text)))
  .catch(err => console.error(err));
