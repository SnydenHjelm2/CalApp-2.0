import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { apiRequest } from "../../services/api.js";

export class LoginRegister extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({mode: "open"});
        this.sub();

        this.render(this.getAttribute("version"));
    }

    sub() {
        PubSub.subscribe(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.LOGIN, (data) => {this.render(data)});
        PubSub.subscribe(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.REGISTER, (data) => {this.render(data)});
        PubSub.subscribe(EVENTS.API.RESPONSE.RECEIVED.SUCCESS, async (data) => {
            if (data.action === "register") {
                PubSub.publish(EVENTS.AUTH.REGISTER.SUCCESS, data);
            } else if (data.action === "login") {
                await this.prepareUser(data.body);
                PubSub.publish(EVENTS.AUTH.LOGIN.SUCCESS, data);
            }
        });
        PubSub.subscribe(EVENTS.API.RESPONSE.RECEIVED.FAILED, (data) => {
            if (data.action === "register") {
                PubSub.publish(EVENTS.AUTH.REGISTER.FAILED, data);
            } else if (data.action === "login") {
                PubSub.publish(EVENTS.AUTH.LOGIN.FAILED, data);
            }
        });
        PubSub.subscribe(EVENTS.AUTH.REGISTER.START, async (data) => {
            PubSub.publish(EVENTS.AUTH.REGISTER.PENDING);
            await apiRequest("register", "users", "POST", data);
        });
        PubSub.subscribe(EVENTS.AUTH.REGISTER.PENDING, () => {
            this.shadowRoot.querySelector(".lr-status").textContent = "Please wait...";
        });
        PubSub.subscribe(EVENTS.AUTH.REGISTER.SUCCESS, (data) => {
            this.shadowRoot.querySelector(".lr-status").textContent = "Register successfull! Redirecting shortly...";
            console.log(data);
            setTimeout(() => {
                PubSub.publish(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.LOGIN, "login");
            }, 3500);
        });
        PubSub.subscribe(EVENTS.AUTH.REGISTER.FAILED, (data) => {
            this.shadowRoot.querySelector(".lr-status").textContent = `Error: ${data.body.error}`;
            console.log(data);
        });
        PubSub.subscribe(EVENTS.AUTH.LOGIN.START, async (data) => {
            PubSub.publish(EVENTS.AUTH.LOGIN.PENDING);
            await apiRequest("login", `users?email=${data.email}&pwd=${data.pwd}`);
        });
        PubSub.subscribe(EVENTS.AUTH.LOGIN.PENDING, () => {
            this.shadowRoot.querySelector(".lr-status").textContent = "Please wait...";
        });
        PubSub.subscribe(EVENTS.AUTH.LOGIN.SUCCESS, (data) => {
            console.log(data);
            console.log(store.getState());
            this.visibility("none");
        });
        PubSub.subscribe(EVENTS.AUTH.LOGIN.FAILED, (data) => {
            this.shadowRoot.querySelector(".lr-status").textContent = `Error: ${data.body.error}`;
            console.log(data);
        });
        PubSub.subscribe(EVENTS.AUTH.LOGOUT, () => {
            localStorage.removeItem("user");
            store.resetState(true);
            this.visibility("flex");
            this.render();
        });
    }

    render(version) {
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/views/login-register/login-register.css">
            <h1>weSYNC</h1>
        `;
        if (!version) {
            this.shadowRoot.innerHTML += `
                <p>Welcome to weSYNC!</p>
                <button id="lr-register-nav">Register</button>
                <button id="lr-login-nav">Log In</button>
            `;
            this.shadowRoot.querySelector("#lr-register-nav").addEventListener("click", () => {
                PubSub.publish(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.REGISTER, "register");
            });
            this.shadowRoot.querySelector("#lr-login-nav").addEventListener("click", () => {
                PubSub.publish(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.LOGIN, "login");
            });
        } else if (version === "register") {
            this.shadowRoot.innerHTML += `
                <p>Enter the fields to register</p>
                <input id="lr-name" type="text" placeholder="Name...">
                <input id="lr-email" type="text" placeholder="Email...">
                <input id="lr-password" type="password" placeholder="Password...">
                <button id="lr-register">Register</button>
                <p class="lr-status"></p>
                <p class="lr-switch">Already have an account? Log in here!</p>
            `;
            this.shadowRoot.querySelector(".lr-switch").addEventListener("click", () => {
                PubSub.publish(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.LOGIN, "login");
            });
            this.shadowRoot.querySelector("#lr-register").addEventListener("click", () => {
                let name = this.shadowRoot.querySelector("#lr-name").value;
                let email = this.shadowRoot.querySelector("#lr-email").value;
                let pwd = this.shadowRoot.querySelector("#lr-password").value;

                PubSub.publish(EVENTS.AUTH.REGISTER.START, {
                    name: name,
                    email: email,
                    pwd: pwd
                });
            });
        } else if (version === "login") {
            this.shadowRoot.innerHTML += `
                <p>Please enter your credentials to log in</p>
                <input id="lr-email" type="text" placeholder="Email...">
                <input id="lr-password" type="password" placeholder="Password...">
                <button id="lr-login">Log in</button>
                <p class="lr-status"></p>
                <p class="lr-switch">Don't have an account? Register today!</p>
            `;
            this.shadowRoot.querySelector(".lr-switch").addEventListener("click", () => {
                PubSub.publish(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.REGISTER, "register");
            });
            this.shadowRoot.querySelector("#lr-login").addEventListener("click", () => {
                let email = this.shadowRoot.querySelector("#lr-email").value;
                let pwd = this.shadowRoot.querySelector("#lr-password").value;

                PubSub.publish(EVENTS.AUTH.LOGIN.START, {
                    email: email,
                    pwd: pwd
                });
            });
        } 
    }

    visibility(type) {
        this.style.display = type;
    }

    async prepareUser(user) {
        let state = {
            user: {...user},
        }
        delete state.user.pwd;
        //users_calendars
        let users_calendars = await apiRequest("prepare::users_calendars", `users_calendars?userId=${user.id}`);
        state.users_calendars = users_calendars.body;

        //calendars
        let calendars = [];
        for (let connection of users_calendars.body) {
            let result = await apiRequest("prepare::calendars", `calendars?id=${connection.calId}`);
            calendars.push(result.body);
        }
        state.calendars = calendars;

        //users_events
        let users_events = await apiRequest("prepare::users_events", `users_events?userId=${user.id}`);
        state.users_events = users_events.body;

        //events
        let events = [];
        for (let connection of users_events.body) {
            let result = await apiRequest("prepare::events", `events?eventId=${connection.eventId}`);
            events.push(result.body);
        }
        state.events = events;

        //users_users
        let users_users = await apiRequest("prepare::users_users", `users_users?userId=${user.id}`);
        console.log(users_users);
        state.users_users = users_users.body;

        //cal_msgs
        let cal_msgs = [];
        for (let cal of calendars) {
            let result = await apiRequest("prepare::cal_msgs", `cal_msgs?calId=${cal.id}`);
            cal_msgs = [...cal_msgs, ...result.body];
        }
        state.cal_msgs = cal_msgs;

        //priv_msgs
        let priv_msgs = await apiRequest("prepare::priv_msgs", `priv_msgs?userId=${user.id}`);
        state.priv_msgs = priv_msgs.body;

        store.setState(state);

        localStorage.setItem("user", JSON.stringify({email: user.email, pwd: user.pwd}));
    }
}

customElements.define("login-register", LoginRegister);