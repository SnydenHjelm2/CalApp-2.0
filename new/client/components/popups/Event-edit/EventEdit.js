
import { textButton } from "../../../components/text-button/textButton.js";

import { PubSub } from "../../../core/store/pubsub.js";
import { store } from "../../../core/store/store.js";
import { EVENTS } from "../../../core/store/events.js";
import { apiRequest } from "../../../services/api.js";

export class EventEdit extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.stateData = store.getState();

        this.cssPathMain = "../../../assets/vars.css";
        this.cssPathComponent = "../../../components/popups/Event-edit/EventEdit.css";
    }

    async render() {
        const html = await ((await fetch("../../../components/popups/Event-edit/event-edit.html")).text());

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="${this.cssPathMain}">
            <link rel="stylesheet" href="${this.cssPathComponent}">

            ${html}
            `;


        this.shadowRoot.addEventListener("click", (e) => {
            console.log(e.target);
            this.pub(e)
        })

    }

    sub() {

        // PubSub.subscribe(EVENTS.POPUP.OPEN.EDIT_EVENT, () =>{
        //     console.log("ecs");
        //     this.render();
        // },true)
    }
    async pub(event) {
        console.log(event.target.dataset.event);

        switch (event.target.dataset.event) {
            case "submit":
                PubSub.subscribe(EVENTS.API.REQUEST.SENT, (data) => {
                    console.log(data);
                })

                //action - skapa egen ''for'' f;r att veta vad g'ller mig
                //endpoint - /
                //method: PATCH
                //body: formData?

                //subscriibe to EVENTS.API.REQUEST.SENT osv to show status of response
                // let eventId = this.getAttribute("eventid")
                // let calId = this.getAttribute("calId")
                // let userId = this.stateData.user.id


                let formData = new FormData(this.shadowRoot.getElementById("event-edit-form"))
                formData.append("eventId", this.getAttribute("eventid"));
                formData.append("calId", this.getAttribute("calId"));
                formData.append("userId", this.stateData.user.id);

                let body = Object.fromEntries(formData)

                console.log(body);


                let sendEventUpdate = await apiRequest("EventUpdate", "events", "PATCH", body)



                // PubSub.publish(EVENTS.POPUP.CLOSE.EDIT_EVENT, null)
                break

            case "close":
                PubSub.publish(EVENTS.POPUP.CLOSE.EDIT_EVENT, null)
                break

        }

    }

    connectedCallback() {
        // this.shadowRoot.addEventlistener("click", (e) => {
        //     let type = this.getAttribute("type");
        //     if (type === "create") this.create();
        // });
        this.render()

        this.sub();

    }

    disconnectedCallback() { }

}
window.customElements.define("event-edit", EventEdit)
// const eventEdit = new EventEdit()
