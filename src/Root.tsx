import React, { createContext, useState, useEffect} from "react";
import Navbar from "./Navbar";
import { setItem, getItem } from "./context";

interface UserContext {
    name: string | undefined;
    setName: React.Dispatch<React.SetStateAction<string>>;
    userID: number | undefined;
    setUserID: React.Dispatch<React.SetStateAction<number | undefined>>;
}

export const userContext = createContext<UserContext | undefined>(undefined);

export default function Root(){

    const [name, setName] = useState<string>(() => {
        return getItem("name");
    })

    const [userID, setUserID] = useState<number | undefined>(() => {
        return getItem("userID");
    })

    
    useEffect(() => {
        if (name) {
            setItem("name", name)
        } else {
            localStorage.removeItem("name")
        }
    }, [name])

    useEffect(() => {
        if (userID) {
            setItem("userID", userID)
        } else {
            localStorage.removeItem("userID")
        }
    }, [userID])

    return (
        <>
            <userContext.Provider value={{name, setName, userID, setUserID}}>
                <Navbar />
            </userContext.Provider>
        </>
    )
}