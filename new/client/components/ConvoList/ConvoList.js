import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";


const timestamp = (msg) => `${msg.date}T${msg.time}`;

export class ConvoList extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.currentFilter = "all";
        this.convos = [];
    }

    connectedCallback() {
        this.convos = this.getConvos();
        this.render();

        this.unsubscribes = Object.entries(EVENTS.FILTER.CHAT).map(([key, eventName]) =>
            PubSub.subscribe(eventName, () => {
                this.currentFilter = key.toLowerCase();
                this.renderConvos();
            })
        );
    }

    disconnectedCallback() {
        this.unsubscribes.forEach(unsubscribe => unsubscribe());
    }

    render() {
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/assets/vars.css">
            <link rel="stylesheet" href="/components/ConvoList/style.css">
        `;
        this.renderConvos();
    }

    renderConvos() {
        this.shadowRoot.querySelectorAll("convo-card").forEach(card => card.remove());

        const visible = this.convos.filter(convo =>
            this.currentFilter === "all" || convo.type === this.currentFilter
        );

        for (const convo of visible) {
            const card = document.createElement("convo-card");
            card.dataset.id = convo.id;
            card.conversation = convo;      //  .latest visar senaste meddelandet (obj).
            this.shadowRoot.appendChild(card);

        }
    }

    getConvos() {
        const { user, priv_msgs, cal_msgs, users, calendars } = store.getState();
        const entries = [];   // { id, type, msg }

        for (const msg of priv_msgs) {
            if (msg.senderId === user.id) {
                entries.push({ id: msg.receiverId, type: "dm", msg: msg });
            } else if (msg.receiverId === user.id) {
                entries.push({ id: msg.senderId, type: "dm", msg: msg });
            }
            // meddelanden som inte rör mig hoppas över
        }

        for (const msg of cal_msgs) {
            entries.push({ id: msg.calId, type: "cal", msg: msg });
        }

        const convos = [];   // { id, type, latest }

        for (const entry of entries) {
            const existing = convos.find(c => c.id === entry.id && c.type === entry.type);

            if (!existing) {
                // första meddelandet vi ser i den här konversationen
                convos.push({ id: entry.id, type: entry.type, latest: entry.msg });
            } else if (timestamp(entry.msg) > timestamp(existing.latest)) {
                existing.latest = entry.msg;
            }
        }
        const result = [];

        for (const convo of convos) {
            let info;
            if (convo.type === "dm") {
                info = users.find(u => u.id === convo.id);
            } else {
                info = calendars.find(c => c.id === convo.id);
            }

            if (!info) continue;   // TILLFÄLLIGT: hoppa över poster som saknas i state (users-objekt saknar users??)

            result.push({ ...info, type: convo.type, latest: convo.latest });
        }

        result.sort((a, b) => timestamp(b.latest).localeCompare(timestamp(a.latest)));

        return result;
    }
}

customElements.define("convo-list", ConvoList);