import { apiRequest } from "../../services/api.js";
import { EVENTS } from "../store/events.js";
import { PubSub } from "../store/pubsub.js";

export const router = {
    change(path) {
        history.pushState({path: `/${path}`}, "", `/${path}`);
        this.pub();
    },

    async driver() {
        let user = localStorage.getItem("user");
        if (user) {
            console.log("Logged in: " + user);
            user = JSON.parse(user);
            await apiRequest("login", `users?email=${user.email}&pwd=${user.pwd}`);
            this.read();
        } else {
            this.change("");
            this.read();
        }

        this.sub();
    },

    pub() {
        let urlData = this.read();
        if (urlData.subview) {
            PubSub.publish(EVENTS.SUBVIEW[urlData.subview.toUpperCase()], urlData);
        } else {
            PubSub.publish(EVENTS.VIEW[urlData.view.toUpperCase()], urlData);
        }
    },

    read() {
        let url = this.url();
        let path = url.pathname;
        let view = url.pathname.split("/")[1];
        let subview = url.pathname.split("/")[2];
        let params = url.searchParams;

        if (view === "") view = "home";

        let obj = { path: `${path}`, view: view };
        if (subview) obj.subview = subview;
        if (params.size > 0) {
            obj.params = Object.fromEntries(params);
            let paramKeys = Object.keys(obj.params);
            for (let key in obj.params) {
                obj.path += `?${key}=${obj.params[key]}`;
                if (key !== paramKeys[paramKeys.length - 1]) obj.path += "&";
            }
        }

        //console.log(obj);
        return obj;
    },

    sub() {

    },

    url() {
        return new URL(window.location.href);
    }
}