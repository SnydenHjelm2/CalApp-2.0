
import { state } from "./state.js";

class Store {

    static allStates = [];
    static allListeners = {};

    constructor(initialState) {
        this._state = structuredClone(initialState);
        this.lastState = null;
        Store.allStates.push(this._state)
    }

    getState() {
        return structuredClone(this._state);
    }


    // Expects: {key1: callback1, key2: callback2...}, supports multiple keys
    setState(newState, data, consoleLogIt = false) {
        // Reject invalid format
        if (typeof newState !== "object" || Array.isArray(newState)) {
            return false;
        }

        if (consoleLogIt) {
            console.log("New store setState: ", newState);
        }

        this.lastState = this.getState();

        for (let key in newState) {
            if (!this._state[key]) {
                delete newState[key];
                continue;
            }

            if (key === "user") {
                newState[key] = {...this.getState()[key], ...newState[key]};
                delete newState[key].pwd; 
                continue;
            }

            if (newState[key].length === 0) continue;
            newState[key] = [...this.getState()[key], ...newState[key]];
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

        let stateKey = this.getState()[key];
        if (!stateKey) return false;

        let index = stateKey.findIndex((x) => x.id === obj.id);
        if (index < 0) return false;

        stateKey.splice(index, 1);

        this._state[key] = stateKey;
        this.notify(key, stateKey);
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
    }

    notify(keyName, data, consoleLogIt = false) {

        if (consoleLogIt) {
            console.log("New store notify: ", keyName, " with data: ", data);
        }
        
        if (!Store.allListeners[keyName]) {

            return "No listeners for event"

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