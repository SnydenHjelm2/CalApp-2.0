
import { textButton } from "../../../components/text-button/textButton.js";
import { personWidget } from "../../../components/person-widget/personWidget.js";
import { PubSub } from "../../../core/store/pubsub.js";
import { store } from "../../../core/store/store.js";
import { EVENTS } from "../../../core/store/events.js";
import { apiRequest } from "../../../services/api.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Maj", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dec"];

export class EventCard extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.stateData = store.getState();

        this.cssPathMain = "../../../assets/vars.css";
        this.cssPathComponent = "../../../components/popups/Event-card/EventCard.css";
    }

    checkUser() {

        console.log("st", this.stateData);
        let eventId = this.getAttribute("eventid")
        console.log("attr eventid", eventId);

        let eventForRender

        for (let event of this.stateData.users_events) {

            if (event.eventId == this.getAttribute("eventId")) {
                if (event.userId == this.stateData.user.id) {
                    console.log("event user", event);
                    eventForRender = event
                };
            }
        }
        if (eventForRender.isCreator) {
            console.log(1);
            this.render("../../../components/popups/Event-card/event-host.html")
        } else {
            console.log(0);
            this.render("../../../components/popups/Event-card/event-guest.html");
        }
    }

    async render(htmlForUser) {
        console.log(htmlForUser);

        let userHTML = await ((await fetch(htmlForUser)).text());

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="${this.cssPathMain}">
            <link rel="stylesheet" href="${this.cssPathComponent}">
            <h1 data-event="close">${this.stateData.calendars.find((cal) => { return (cal.id == this.getAttribute("calId")) }).name}</h1>

            ${userHTML}
            `;

        let eventData
        for (let event of this.stateData.events) {
            if (event.id == this.getAttribute("eventId")) {
                eventData = event
            }
        }
        console.log("event itself", eventData);

        let htmlElements = this.shadowRoot.querySelectorAll("[data-event]");
        console.log(htmlElements);

        Object.entries(eventData).forEach(([key, value]) => {
            for (let element of htmlElements) {
                if (element.dataset.event == key) {
                    if (key == "date") {
                        value = this.formatDate(value);
                    }
                    element.innerHTML = value
                }
            }
        })
        for (let element of htmlElements) {
            if (element.dataset.event == "people") {
                this.countPeople(element)
            }
        }


        this.shadowRoot.addEventListener("click", (e) => {
            console.log(e.target);
            this.pub(e)
        })

    }

    formatDate(date) {
        const [y, m, d] = date.split("-");

        return `<p>${Number(d)} ${MONTHS[Number(m) - 1]}</p>
        <p>${Number(y)}</p>`


    }

    countPeople(element) {
        console.log(element);

        let peopleNumber = 0
        let fromCal = 0
        for (let event of this.stateData.users_events) {
            if (event.eventId == this.getAttribute("eventId") && event.isComing) {
                peopleNumber++;
                console.log("userid event", event);

                for (let cal of this.stateData.users_calendars) {
                    if (event.userId == cal.userId && this.getAttribute("calId") == cal.calId) {
                        fromCal++
                        console.log("user cal", cal);
                        break
                    }
                }
            }
        }

        element.querySelector("h2").textContent = `${peopleNumber} is coming`;
        element.querySelector("#event-people>div").innerHTML = `
            <person-widget>${fromCal} from kalender</person-widget>
            <person-widget>${peopleNumber - fromCal} quests</person-widget>
            `

        return element


    }

    sub() {
        // PubSub.subscribe(EVENTS.POPUP.OPEN.EVENT, () =>{
        //     this.render();
        // })

    }
    async pub(event) {
        console.log(event.target.dataset.event);

        switch (event.target.dataset.event) {
            case "edit-event":
                PubSub.publish(EVENTS.POPUP.OPEN.EDIT_EVENT, ({ eventId: this.getAttribute("eventid"), calId: this.getAttribute("calId") }), true)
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

            case "comming": {
                //PubSub.publish(EVENTS.POPUP.CLOSE.EVENT, null)
                let body = {
                    "userId": this.stateData.user.id,
                    "eventId": this.getAttribute("eventId"),
                    "isInterested": 0,
                    "isComing": 1,
                    "isNotComing": 0,
                }
                let sendEventUpdate = await apiRequest("User_EventUpdate", "users_events", "PATCH", body)
                break
            }

            case "intrested": {
                // PubSub.publish(EVENTS.POPUP.CLOSE.EVENT, null)
                let body = {
                    "userId": this.stateData.user.id,
                    "eventId": this.getAttribute("eventId"),
                    "isInterested": 1,
                    "isComing": 0,
                    "isNotComing": 0,
                }
                let sendEventUpdate = await apiRequest("User_EventUpdate", "users_events", "PATCH", body)
                break
            }

            case "not-comming": {
                //PubSub.publish(EVENTS.POPUP.CLOSE.EVENT, null)
                let body = {
                    "userId": this.stateData.user.id,
                    "eventId": this.getAttribute("eventId"),
                    "isInterested": 0,
                    "isComing": 0,
                    "isNotComing": 1,
                }
                let sendEventUpdate = await apiRequest("User_EventUpdate", "users_events", "PATCH", body)

                break
            }


        }

    }

    connectedCallback() {
        // this.shadowRoot.addEventlistener("click", (e) => {
        //     let type = this.getAttribute("type");
        //     if (type === "create") this.create();
        // });
        this.checkUser()

    }

    disconnectedCallback() { }

}
window.customElements.define("event-card", EventCard)
//window.customElements.define("home-view", EventCard)
// const eventCard = new EventCard()

