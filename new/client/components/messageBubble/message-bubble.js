

import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";



export class chatSubview extends HTMLElement {


    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.render();
        this.messages = null;

    }


    connectedCallBack() {

    }

    render() {
        const state = store.getState();
        this.messages = state.priv_msgs;
        this.currentUser = state.user;

        this.reciever = // hämta via API users namn

        this.shadowRoot.innerHTML = `
                <link href="/components/chatSubview/cstyle.css">
                <h2>${this.user.name}</h2>
                <container></container>
        `
        this.messages.forEach(msg => {
            const wasSent = (msg.date < new date()) ? msg.date : msg.time;
            this.shadowRoot.querySelector("container").innerHTML += `
                
                <span class="dateTime">${wasSent}</span>
                <span class="sender">${}</span>

                <message-bubble class="${sender.id === user.id ? "sender" : "reciever"}"> 
                    ${msg.content}
                </message-bubble>
            `
        });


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
        /* 
            prenemurera på: 
                EVENTS.CHAT.SENT
            
        */

        PubSub.subscribe(EVENTS.CHAT.SENT, () => {

        })
    }


}