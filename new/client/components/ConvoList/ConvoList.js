import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";


export class ConvoList extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.state = store.getState();
        this.currentFilter = "all";

        this.relevantIDs = this.getRelevantIDs();
        this.convosWithUser = this.getAllConvos();

        this.render();
        this.sub();
    }

    connectedCallback() {

    }

    render() {
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/components/ConvoList/style.css">
        `;
        this.renderConvos();
    }

    renderConvos() {
        this.shadowRoot.querySelectorAll("convo-card").forEach(card => card.remove());

        const filteredConvos = this.convosWithUser.filter(convo => {
            if (this.currentFilter === "all") return true;
            return convo.type === this.currentFilter;
        });

        // Latest active - top to bottom
        for (const convo of filteredConvos) {
            const card = document.createElement("convo-card");
            card.dataset.id = convo.id;
            //            card.conversation = convo;
            this.shadowRoot.appendChild(card);

            PubSub.publish(EVENTS.COMPONENT.CONVO_CARD.CREATED, convo);
        }
    }

    getRelevantIDs() {
        const user = this.state.user;

        const messages = [
            ...this.state.priv_msgs,
            ...this.state.cal_msgs
        ];

        const mappedIDs = messages.map(msg => {

            if (msg.calId) {
                return msg.calId;
            }

            if (msg.senderId === user.id) {
                return msg.receiverId;
            }

            if (msg.receiverId === user.id) {
                return msg.senderId;
            }

            return null;
        });

        return [...new Set(mappedIDs.filter(id => id !== null))];
    }

    getLatestMessage(targetId, type) {

        const originalMessages = type === "cal"
            ? this.state.cal_msgs
            : this.state.priv_msgs;


        const convoMessages = originalMessages.filter(msg => {
            if (type === "cal") {
                return msg.calId === targetId;
            }

            return (
                (msg.senderId === currentUserId && msg.receiverId === targetId) ||
                (msg.senderId === targetId && msg.receiverId === currentUserId)
            );
        })

        const sortedMessages = (convoMessages.sort((a, b) => {
            const timeStampA = `${a.date}T${a.time}`
            const timeStampB = `${b.date}T${b.time}`

            return timeStampA.localeCompare(timeStampB);
        }))

        return sortedMessages.at(-1);

        // 1 MESSAGE:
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

    getAllConvos() {
        const relevantIDs = new Set(this.relevantIDs);

        const users = this.state.users
            .filter(user => relevantIDs.has(user.id))
            .map(user => ({
                ...user,
                type: "dm",
                latest: this.getLatestMessage(user.id, "dm")
            }));

        const cals = this.state.calendars
            .filter(cal => relevantIDs.has(cal.id))
            .map(cal => ({
                ...cal,
                type: "cal",
                latest: this.getLatestMessage(cal.id, "cal")
            }));


        const sortedConvos = [...users, ...cals].sort((a, b) => {
            const timeA = a.latest ? `${a.latest.date}T${a.latest.time}` : "";
            const timeB = b.latest ? `${b.latest.date}T${b.latest.time}` : "";
            return timeB.localeCompare(timeA);
        });
        console.log("In order: ", sortedConvos);

        return sortedConvos;
    }

    sub() {
        for (const [key, eventName] of Object.entries(EVENTS.FILTER.CHAT)) {

            PubSub.subscribe(eventName, () => {
                this.currentFilter = key.toLowerCase();
                this.renderConvos();
            });

        }

        //PubSub.subscribe(EVENTS.SEARCH.)
    }
}

customElements.define("convo-list", ConvoList);