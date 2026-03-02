import express from "express";
// import bodyParser from "body-parser";
import { Client } from "pg";
import env from 'dotenv';
env.config();

const app = express();
const port = process.env.PORT_ENV || 1500;

const db=new Client({
    connectionString:process.env.DATABASE_URL_ENV ,
    ssl: {
        rejectUnauthorized: false
    }
})

db.connect();

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));


let items;
// let items = [
//   { id: 1, title: "Buy milk" },
//   { id: 2, title: "Finish homework" },
// ];

async function getItems(){
    const dbres= await db.query('select * from items order by id');
    items=dbres.rows;
}

app.get("/", async (req, res) => {
    await getItems();
    res.render("index.ejs", {
        listTitle: "Today", 
        listItems: items,
    });
});

app.post("/add", async (req, res) => {
    const item = req.body.newItem;
//  res.send(item);
    const dbres= await db.query('insert into items (title) values ($1) returning *', [item])
    console.log(dbres.rows)
//  items.push({ title: item });
    res.redirect("/");
});

app.post("/edit", async (req, res) => {
    // res.send(req.body)
    const dbres=await db.query(
        'update items set title=$1 where id=$2 returning *', 
        [req.body.updatedItemTitle, req.body.updatedItemId]
    );
    // console.log(dbres.rows);
    res.redirect('/');
});

app.post("/delete",  async (req, res) => {
    // res.send(req.body)
    await db.query(`delete from items where id=${req.body.deleteItemId}`);
    res.redirect('/');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
