import { PubSub } from "../core/store/pubsub.js";
import { EVENTS } from "../core/store/events.js";
import { store } from "../core/store/store.js";

//Args: 
//action - name of the action the request is for (ex register, login etc). Used to identify response.
//endpoint - endpoint of API to be reached (without /)
//method: request HTTP method (set to GET by default)
//body: request-body if request requires one (POST, PATCH, DELETE). Set to null by default
export const apiRequest = async (action, endpoint, method = "GET", body = null) => {
    let options = {
        headers: {"Content-Type": "application/json"},
        method: method.toUpperCase()
    }
    if (body) options.body = JSON.stringify(body);

    try {
        let req = new Request(`http://localhost:8000/${endpoint}`, options);
        PubSub.publish(EVENTS.API.REQUEST.SENT, {
            req: req,
            action: action
        });
        let resp = await fetch(req);

        let reso = await resp.json();

        let obj = {
            action: action,
            endpoint: endpoint,
            method: method.toUpperCase(),
            status: resp.status,
            statusText: resp.statusText,
            body: reso
        }

        if (resp.ok) {
            PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.SUCCESS, obj);
            //Only updates state if response was good. store.setState() handles the rest
            if (action == "search"){
                return;
            }
            let state = {};
            state[endpoint.split("?")[0]] = obj.body;
            store.setState(state, obj);
        } else {
            PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.FAILED, obj);
        }

        return obj;
    } catch (e) {
        PubSub.publish(EVENTS.API.REQUEST.NETWORK_ERROR, {
            error: e,
            action: action
        });
        return {
            error: e,
            action: action
        };
    }
}