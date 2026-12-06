import React, { createContext, useState, useEffect} from "react";
import Navbar from "./Navbar";
// Import setItem and getItem functions from context.ts
import { setItem, getItem } from "./context";

// Define an interface with several data types
interface UserContext {
    name: string | undefined; // variable must be a string or undefined data type
    setName: React.Dispatch<React.SetStateAction<string>>; // variable must React.Dispatch object that accepts a string data type
}

// Create a context variable using React Hook createContext() that accepts a UserContext interface or an undefined data type
// Initialize the userContext as undefined and make it public
export const userContext = createContext<UserContext | undefined>(undefined);

export default function Root(){

    // Initialize two variables using useState that accepts a string data type
    const [name, setName] = useState<string>(() => {
        // Run a callback function to retrieve and return a name from the local storage
        return getItem("name");
    })

    // Run this effect when the name variable is changed
    useEffect(() => {
        // If "name" variable from useState is defined, store it into the browser's local storage
        if (name) {
            setItem("name", name)
        }
        // else, if the name is undefined or empty or deleted, remove it from the local storage
        else {
            localStorage.removeItem("name")
        }
    }, [name])

    return (
        <>
            {/*
                Wrap the Navigation Bar component inside the userContext.Provider
                and allow name and setName variables to be shared by all children components
                of Navigation Bar component and itself
             */}
            <userContext.Provider value={{name, setName}}>
                <Navbar />
            </userContext.Provider>
        </>
    )
}