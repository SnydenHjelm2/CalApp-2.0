
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { apiRequest } from "../../services/api.js";


export class ConvoCard extends HTMLElement {


    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.data = null;

        this.sub();
    }

    connectedCallback() {
        if (this.data) {
            this.render();
        }
    }

    formatDateTime(dateStr, timeStr) {

        const today = new Date().toLocaleDateString("se-SE");

        const local = `${dateStr}T${timeStr}:00`;
        const seconds = Math.floor(new Date() - new Date(local)) / 1000;

        if (seconds < 60) return `Just now`;

        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes} min ago`

        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;

        const days = Math.floor(hours / 24);
        if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`

        const months = Math.floor(days / 30);
        if (months < 12) return `${months} ${months === 1 ? "month" : "months"} ago`


    }

    render() {
        if (!this.data || !this.data.latest) return;
        console.log("skapa");



        const lastMsg = this.data.latest;
        const date = lastMsg.date;
        const time = lastMsg.time;
        const sentWhen = this.formatDateTime(date, time);

        this.shadowRoot.innerHTML = `
                <link rel="stylesheet" href="/components/ConvoCard/style.css">

                <div class="picture"></div>

                <div class="right">
                    <div class="meta">
                        <h2>${this.data.name}</h2>
                        <p class="textSent">${sentWhen}</p>
                    </div>
                    <p>${lastMsg.content}</p>
                </div>
            `

        /*
        Object { 
            id: "6af59510520a7", 
            senderId: "65e10aa11a001", 
            receiverId: "65f3aa11a009", … }
            content: "Let me know when you're free to chat about the schedule."
            date: "2026-11-29"
            id: "6af59510520a7"
            receiverId: "65f3aa11a009"
            senderId: "65e10aa11a001"
            time: "18:00"
        */
    }

    sub() {
        PubSub.subscribe(EVENTS.COMPONENT.CONVO_CARD.CREATED, (convoData) => {
            console.log(convoData.id);
            console.log(this.dataset.id);

            if (convoData.id === this.dataset.id && !this.data) {
                this.data = convoData;
                this.render();
            }
        });


        // Subscribe på....
    }


}

customElements.define("convo-card", ConvoCard);