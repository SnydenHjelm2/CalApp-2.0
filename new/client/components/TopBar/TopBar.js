
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";


export class TopBar extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.data = store.getState();
        this.render();
    }

    render() {
        const logoPath = "/components/TopBar/logo_weSYNC.png";

        this.shadowRoot.innerHTML = `
                <link rel="stylesheet" href="/components/TopBar/TopBar.css">
                
                <section>
                    <img src="${logoPath}">
                    <p id="initials"></p>
                </section>
            `;
    }

    connectedCallback() {
        const logoutBtn = this.shadowRoot.querySelector("#initials");
        logoutBtn.addEventListener("click", this.onclick);
    }

    onclick() {
        PubSub.publish(EVENTS.AUTH.LOGOUT)
        //this.pubevent(EVENTS.AUTH.LOGOUT);
    }

    pubevent(eventname) {
        PubSub.publish(eventname, null, true);
    }
}

customElements.define("top-bar", TopBar)