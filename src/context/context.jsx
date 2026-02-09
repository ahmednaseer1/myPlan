import { useContext, createContext, useState } from "react";

const userContext = createContext();

export function useApp(){
    return useContext(userContext)
}

export default function AppProvider({children}){
    const [userId, setUserId] = useState("");
    const [userName, setUserName] = useState("");

    const values = {
        userId,
        setUserId,
        userName,
        setUserName
    }

    return(
        <userContext.Provider value={values}>
            {children}
        </userContext.Provider>
    )
}