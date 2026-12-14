
import { state } from "./state.js";

class Store {

    static allStates = [];
    static allListeners = {};

    constructor(initialState) {
        this._state = structuredClone(initialState);
        this.lastState = null;
        Store.allStates.push(this._state)
    }

    //Edit an object in the state, key: name of the key, obj: the object you want to edit
    editInState(key, obj) {
        if (typeof obj !== "object" || Array.isArray(obj)) {
            return false;
        }

        let state = this.getState();
        if (!Object.hasOwn(state, key)) return false;

        let index = state[key].findIndex((x) => x.id === obj.id);
        if (index < 0) return false;

        state[key][index] = obj;
        return state[key];
    }

    getState() {
        return structuredClone(this._state);
    }


    // Expects: {key1: callback1, key2: callback2...}, supports multiple keys
    setState(newState, responseData = {}, consoleLogIt = false) {
        // Reject invalid format
        if (typeof newState !== "object" || Array.isArray(newState)) {
            return false;
        }

        const noUpdate = ["register", "search"];
        //Actions that do not update state should return early. Add them to noUpdate array
        if (noUpdate.includes(responseData.action)) return false;

        //Removes keys from newState that do not exist in state
        for (let key in newState) {
            if (!Object.hasOwn(this._state, key)) delete newState[key];
        }

        if (consoleLogIt) {
            console.log("New store setState: ", newState);
        }

        this.lastState = this.getState();

        //Checks if the "action" was "login" - should alter the "user" key and not "users" key
        if (responseData.action === "login") {
            newState.user = newState.users;
            delete newState.users;
            delete newState.user.pwd;
            this._state = Object.assign(this._state, newState);
            return true;
        }

        //Checks for GET and POST methods. I think they should work with the same logic (adding data to state)
        if (responseData.method === "GET" || responseData.method === "POST") {
            for (let key in newState) {

                if (Array.isArray(newState[key])) {
                    newState[key] = [...this.getState()[key], ...newState[key]];
                } else {
                    if (key === "users") delete newState[key].pwd;
                    newState[key] = [...this.getState()[key], newState[key]];
                }
            }
        }

        //Check for PATCH method. Alters existing objects in state. Returns false if no matching object in state was found
        if (responseData.method === "PATCH") {
            for (let key in newState) {
                for (let obj in newState[key]) {
                    let alteredArr = this.editInState(key, obj);
                    if (!alteredArr) return false;
                    newState[key] = alteredArr;
                }
            }
        }

        //Check for DELETE method. Deletes existing objects from state. Returns false if object was not found in state.
        if (responseData.method === "DELETE") {
            for (let key in newState) {
                for (let obj in newState[key]) {
                    let alteredArr = this.removeFromState(key, obj);
                    if (!alteredArr) return false;
                    newState[key] = alteredArr;
                }
            }
        }

        this._state = Object.assign(this._state, newState);

        // Notify about state change per key
        for (let keyName in newState) {
            this.notify(keyName);
        }

        if (consoleLogIt) {
            console.log("Old state: ", this.lastState);
            console.log("New state: ", this.getState());
        }

        return true;
    }

    //key: key-name in state, obj: the object you want to remove from state
    removeFromState(key, obj) {
        if (typeof obj !== "object" || Array.isArray(obj)) {
            return false;
        }

        let state = this.getState();
        if (!Object.hasOwn(state, key)) return false;

        let index = state[key].findIndex((x) => x.id === obj.id);
        if (index < 0) return false;

        state[key].splice(index, 1);
        return state[key];
    }

    set state(value) {
        throw new Error("Not allowed");
    }

    subscribe(keyName, listener, consoleLogIt = false) {

        if (consoleLogIt) {
            console.log("New store subscribe: ", keyName, " with listener: ", listener);
        }
        
        if (!Store.allListeners[keyName]) {

            Store.allListeners[keyName] = []

        };

        Store.allListeners[keyName].push(listener);

        return () => {
            Store.allListeners[keyName] = Store.allListeners[keyName].filter(l => l !== listener);
        }
    }

    notify(keyName, data, consoleLogIt = false) {

        if (consoleLogIt) {
            console.log("New store notify: ", keyName, " with data: ", data);
        }
        
        if (!Store.allListeners[keyName]) {

            return "No listeners for key"

        } else {

            Store.allListeners[keyName].forEach(listener => listener(data));
        }
    }


    // Reset state.js (if user logs ut etc)
    resetState(consoleLogIt = false) {
        this.setState(structuredClone(state));

        if (consoleLogIt) {
            console.log("New store resetState", this.getState());
        }

        // Notify about state change per key
        for (let keyName in this._state) {
            this.notify(keyName);
        }
    }

}

export const store = new Store(state);