import { apiRequest } from "../../services/api.js";
import { EVENTS } from "../store/events.js";
import { PubSub } from "../store/pubsub.js";

export const router = {
    all: [],

    async driver() {
        let user = localStorage.getItem("user");
        if (user) {
            console.log("Logged in: " + user);
            user = JSON.parse(user);
            await apiRequest("login", `users?email=${user.email}&pwd=${user.pwd}`);
        }

        this.sub();
    },

    getAll() {
        return [...this.all];
    },

    getLast() {
        return this.last;
    },

    last: {},

    navigate(view, subview, params = {}) {
        this.last = this.url();
        this.all.push(this.url());

        let obj = { path: `/${view}`, view: view };
        if (subview) {
            obj.subview = subview;
            obj.path += `/${subview}`;
        }
        let paramKeys = Object.keys(params);
        if (paramKeys.length > 0) {
            obj.params = params;
            for (let key in params) {
                obj.path += `?${key}=${params[key]}`;
                if (key !== paramKeys[paramKeys.length - 1]) obj.path += "&";
            }
        }

        history.pushState(obj, "", obj.path);
    },

    pub() {
        
    },

    sub() {
        PubSub.subscribe(EVENTS.VIEW.HOME, () => {
            router.navigate("");
        });
        PubSub.subscribe(EVENTS.VIEW.CALS, () => {
            router.navigate("calendars");
        });
        PubSub.subscribe(EVENTS.VIEW.SEARCH, () => {
            router.navigate("search");
        });
        PubSub.subscribe(EVENTS.VIEW.CHAT, () => {
            router.navigate("chat");
        });
        PubSub.subscribe(EVENTS.VIEW.PROFILE, () => {
            router.navigate("profile");
        });
    },

    url() {
        return new URL(window.location.href);
    }
}

console.log(router.url());