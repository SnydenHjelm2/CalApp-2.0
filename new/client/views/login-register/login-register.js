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
        PubSub.subscribe(EVENTS.AUTH.LOGIN.SUCCESS, () => {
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
                <text-field id="lr-name" placeholder="Name..."></text-field>
                <text-field id="lr-email" placeholder="Email..."></text-field>
                <text-field id="lr-password" inputType="password" placeholder="Password..."></text-field>
                <button id="lr-register">Register</button>
                <p class="lr-status"></p>
                <p class="lr-switch">Already have an account? Log in here!</p>
            `;
            this.shadowRoot.querySelector(".lr-switch").addEventListener("click", () => {
                PubSub.publish(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.LOGIN, "login");
            });
            this.shadowRoot.querySelector("#lr-register").addEventListener("click", () => {
                let name = this.shadowRoot.querySelector("#lr-name").shadowRoot.querySelector("input").value;
                let email = this.shadowRoot.querySelector("#lr-email").shadowRoot.querySelector("input").value;
                let pwd = this.shadowRoot.querySelector("#lr-password").shadowRoot.querySelector("input").value;

                PubSub.publish(EVENTS.AUTH.REGISTER.START, {
                    name: name,
                    email: email,
                    pwd: pwd
                });
            });
        } else if (version === "login") {
            this.shadowRoot.innerHTML += `
                <p>Please enter your credentials to log in</p>
                <text-field id="lr-email" placeholder="Email..."></text-field>
                <text-field id="lr-password" inputType="password" placeholder="Password..."></text-field>
                <button id="lr-login">Log in</button>
                <p class="lr-status"></p>
                <p class="lr-switch">Don't have an account? Register today!</p>
            `;
            this.shadowRoot.querySelector(".lr-switch").addEventListener("click", () => {
                PubSub.publish(EVENTS.COMPONENT.LOGIN_REGISTER.NAVIGATE.REGISTER, "register");
            });
            this.shadowRoot.querySelector("#lr-login").addEventListener("click", () => {
                let email = this.shadowRoot.querySelector("#lr-email").shadowRoot.querySelector("input").value;
                let pwd = this.shadowRoot.querySelector("#lr-password").shadowRoot.querySelector("input").value;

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
        let pwd = user.pwd;
        //calendars
        await apiRequest("prepare::state::calendars", `calendars?userId=${user.id}`);

        //users_calendars
        for (let cal of store.getState().calendars) {
            await apiRequest("prepare::state::users_calendars", `users_calendars?calId=${cal.id}`);
        }

        //users (from calendars)
        let users_calendars_user_ids = store.getState().users_calendars.map(x => x.userId);
        let unique_users_calendars_user_ids = [];
        for (let id of users_calendars_user_ids) {
            if (!unique_users_calendars_user_ids.includes(id)) unique_users_calendars_user_ids.push(id);
        }
        for (let id of unique_users_calendars_user_ids) {
            if (id === user.id) continue;
            await apiRequest("prepare::state::users::from::calendars", `users?id=${id}`);
        }

        //events
        for (let cal of store.getState().calendars) {
            await apiRequest("prepare::state::events", `events?calId=${cal.id}`);
        }

        //users_events
        for (let event of store.getState().events) {
            await apiRequest("prepare::state::users_events", `users_events?eventId=${event.id}`);
        }

        //users_users
        await apiRequest("prepare::state::users_users", `users_users?userId=${user.id}`);

        let users_users_ids = [];
        users_users_ids = [...users_users_ids, ...store.getState().users_users.map(x => x.user1Id)];
        users_users_ids = [...users_users_ids, ...store.getState().users_users.map(x => x.user2Id)];
        let unique_users_users_ids = [];
        for (let id of users_users_ids) {
            if (!unique_users_users_ids.includes(id)) unique_users_users_ids.push(id);
        }
        for (let id of unique_users_users_ids) {
            if (id === user.id) continue;
            if (store.getState().users.find(x => x.id === id)) continue;
            await apiRequest("prepare::state::users::from::users_users", `users?id=${id}`);
        }

        //cal_msgs
        for (let cal of store.getState().calendars) {
            await apiRequest("prepare::state::cal_msgs", `cal_msgs?calId=${cal.id}`);
        }

        //priv_msgs
        await apiRequest("pepare::state::priv_msgs", `priv_msgs?userId=${user.id}`);

        localStorage.setItem("user", JSON.stringify({email: user.email, pwd: pwd}));
    }
}

customElements.define("login-register", LoginRegister);