//create imports
import { createGoal } from "../indexeddb/dbCreate"

//fetch imports
import { fetchUsername } from "../indexeddb/dbFetch"

export function fetchUser() {
    return localStorage.getItem("activeUserId")
}

export function takeUsername(userId){
    return fetchUsername(userId)
}