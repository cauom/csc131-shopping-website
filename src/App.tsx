import { useState, useEffect } from "react";
import heroImg from './assets/hero.png'
import './App.css'
import './Product.css'
import Product from './Product';

// For the db testing
import type { Schema } from "../amplify/data/resource";
import { generateClient } from "aws-amplify/data";

// client is created which is an object that lets us communicate with the db
// <Schema> allows us to read models such as Todo and Product which was created and tested before integrating it.
const client = generateClient<Schema>();


// Splitting the words function logic
function splitWord(get_word: string): string[] {
  const words: string[] = []; // stores empty array of strings
  let current_word = ""; // the current word we're storing is set to nothing

  // loop logic to split the product name
  for (let i = 0; i < get_word.length; i++) {
    const word_char = get_word[i];
      if (word_char == " ") {
        words.push(current_word); // push the current word to the array
        current_word = ""; // reset the current word to nothing since we pushed it to the array
      } else {
        current_word += get_word[i]; // add the current char of the index into current_word since there is no space in between the words
      }
  }

  words.push(current_word); // push the last word to the array since after it, there's no space which we use to check for when a word ends
  return words; // return the array of words

}

function App() {
  // Products loaded from db
  const [products, setProducts] = useState<Array<Schema["Product"]["type"]>>([]);
  // What the user types in the search bar
  const [search, setSearch] = useState("");
  const [price, setPrice] = useState<number>(9000);
  const [category, setCategory] = useState("");
  
  // Runs this when the page is opened and reads the Product table from the DynamoDB
  useEffect(() => {
    client.models.Product.observeQuery().subscribe({
      next: (data) => setProducts([...data.items]),
    });
  }, []);

  // Is the processing logic; this keeps the products where any word in the name starts with the search text
  //const shown = products.filter((p) => (p.name.toLowerCase().startsWith(search.toLowerCase()) && (Number(p.price) <= Number(price)) && (p.category == category || category == "")));
  
  /* 
  Process for the filter

  searchWords initializes and stores the array of words that is searched in the search bar

  Then shown is the list of products that matches the conditions explained below:

  searchWords.every((typed_word) => etc.)
    This checks every word that the user types and it must match something in the product's name that is separated by a space.
  
  splitWord(p.name.toLowerCase()).some((word) => word.startsWith(typed_word))
    This splits the product's name into words then checks whether at least one of the words starts with the typed word

  Number(p.price) <= Number(price)
    The product's price must be less than or equal to the max price entered

  (p.category == category || category == "")
    The product must be in the selected category or if all is selected, then all products are selected; Since products with no categories disappear if we don't check for ""
  */
  const searchWords = splitWord(search.toLowerCase());
  const shown = products.filter((p) => searchWords.every((typed_word) => splitWord(p.name.toLowerCase()).some((word) => word.startsWith(typed_word))) && (Number(p.price) <= Number(price)) && (p.category == category || category == ""));

  // useEffect(() => {
  //   fetch("https://csc131-shopping-website-production.up.railway.app/")
  //   .then(response => response.json())
  //   .then(data => setTitle(data))
  // })

  return (
    <main>

      {/* Filter Menu */}
      <div id="filter-menu">
        <form action="">
          {/* Price Range Input */}
          <label htmlFor="">Price Range (1-9000)</label><br />
          <label htmlFor="">$ </label>
          
          <input type="number" name="" id="" defaultValue={price} min={1} max={9000} onChange={(e) => {
            setPrice(Number(e.target.value))
            }}/><br />


          <label htmlFor="">Category</label><br />
          {/* Category Options */}
          <select name="" id="" onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            <option value="Clothing">Clothing</option>
            <option value="Footwear">Footwear</option>
            <option value="Electronics">Electronics</option>
            <option value="Kitchen">Kitchen</option>
            <option value="Food">Food</option>
            <option value="Books">Books</option>
          </select>
        </form>
      </div>

      <div style={{display:'flex', justifyContent:'center'}}>
        <h1 style={{width:"fit-content", paddingTop:"0px", fontFamily:"Arial"}} >Shopping Website</h1>
      </div>

      <div style={{display:'flex', justifyContent:'center'}}>
        <input onChange={(e) => setSearch(e.target.value)} id='yolo' type='search' placeholder='Search' style={{width:'25%', border:'2px solid black', borderRadius:'20px', padding:'8px'}}></input>
      </div>

      <div style={{display:"flex", flexWrap:"wrap", justifyContent:"center", gap:"99px", marginTop:"60px"}}>
        {shown.map((p) => <Product key={p.id} id={p.id} image={p.image_url ?? heroImg} name={p.name} price={p.price} category={p.category} stock={p.stock}/>)}
        {shown.length == 0 && <p>No products found.</p>}
      </div>

    </main>
  );
}

export default App;
