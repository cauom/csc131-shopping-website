import React, { createContext, useState, useEffect} from "react";
import Navbar from "./Navbar";
import { setItem, getItem } from "./context";

interface UserContext {
    name: string | undefined;
    setName: React.Dispatch<React.SetStateAction<string>>;
}

export const userContext = createContext<UserContext | undefined>(undefined);

export default function Root(){

    const [name, setName] = useState<string>(() => {
        return getItem("name");
    })

    useEffect(() => {
        if (name) {
            setItem("name", name)
        } else {
            localStorage.removeItem("name")
        }
    }, [name])

    return (
        <>
            <userContext.Provider value={{name, setName}}>
                <Navbar />
            </userContext.Provider>
        </>
    )
}