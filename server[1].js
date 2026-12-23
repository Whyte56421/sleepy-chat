const express = require("express");
const { ExpressPeerServer } = require("peer");

const app = express();
app.use(express.static(__dirname + "/public"));

const port = process.env.PORT || 3000;
const server = app.listen(port, () => console.log("Sleepy Chat: http://localhost:" + port));

const peers = ExpressPeerServer(server);
app.use("/peerjs", peers);

// Who is in the room, oldest first
const here = new Set();
peers.on("connection", c => here.add(c.getId()));
peers.on("disconnect", c => here.delete(c.getId()));

// A visitor only calls people who joined before them
app.get("/members/:id", (req, res) => {
  const all = [...here], i = all.indexOf(req.params.id);
  res.json(i < 0 ? all : all.slice(0, i));
});
