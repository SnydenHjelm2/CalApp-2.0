
import { textButton } from "../../../components/text-button/textButton.js";
import { personWidget } from "../../../components/person-widget/personWidget.js";
import { PubSub } from "../../../core/store/pubsub.js";
import { store } from "../../../core/store/store.js";
import { EVENTS } from "../../../core/store/events.js";


export class EventCard extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.stateData = store.getState();

        this.cssPathMain = "../../../assets/vars.css";
        this.cssPathComponent = "../../../components/popups/Event-card/EventCard.css";
    }

    async checkUser() {

        console.log("st", this.stateData);
        let eventId = this.getAttribute("eventid")
        console.log("attr", eventId);

        let htmlForUser
        let eventForRender



        for (let event of this.stateData.users_events) {

            if (event.eventId == this.getAttribute("eventId")) {
                if (event.userId == this.stateData.user.id) {
                    console.log(event);
                    eventForRender = event
                    
                };

            }
        }
        if (eventForRender.isCreator) {
                        console.log(1);
                        htmlForUser = await ((await fetch("../../../components/popups/Event-card/event-host.html")).text());

                    } else {
                        console.log(0);
                        htmlForUser = await ((await fetch("../../../components/popups/Event-card/event-guest.html")).text());

                    }


        return htmlForUser

    }

    async render() {
        let userHTML = await this.checkUser()
        let calId = this.getAttribute("calId");

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="${this.cssPathMain}">
            <link rel="stylesheet" href="${this.cssPathComponent}">
            <h1 data-event="close">${calId}</h1>

            ${userHTML}
            `;

        this.shadowRoot.addEventListener("click", (e) => {
            console.log(e.target);
            this.pub(e)
        })

    }

    sub() {
        // PubSub.subscribe(EVENTS.POPUP.OPEN.EVENT, () =>{
        //     this.render();
        // })

    }
    pub(event) {
        console.log(event.target.dataset.event);

        switch (event.target.dataset.event) {
            case "edit-event":
                PubSub.publish(EVENTS.POPUP.OPEN.EDIT_EVENT, ({eventId: this.getAttribute("eventid"), calId: this.getAttribute("calId")}), true)
                break

            case "cancel-event":
                PubSub.publish(EVENTS.POPUP.OPEN.CANCEL_EVENT, null)
                break

            case "invite-people":
                PubSub.publish(EVENTS.POPUP.OPEN.INVITE_PEOPLE, null)
                break

            case "close":
                PubSub.publish(EVENTS.POPUP.CLOSE.EVENT, null)
                break

        }

    }

    connectedCallback() {
        // this.shadowRoot.addEventlistener("click", (e) => {
        //     let type = this.getAttribute("type");
        //     if (type === "create") this.create();
        // });
        this.render()

    }

    disconnectedCallback() { }

}
window.customElements.define("event-card", EventCard)
//window.customElements.define("home-view", EventCard)
// const eventCard = new EventCard()

