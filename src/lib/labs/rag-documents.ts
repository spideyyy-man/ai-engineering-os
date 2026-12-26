import type { TestQuestion } from "./rag.ts";

export interface SampleDocument {
    name: string;
    text: string;
    questions: TestQuestion[];
}

/* Both documents are made up. The test questions mix exact words, other forms of a word, and synonyms, because each retriever fails on a different kind. */
export const SAMPLE_DOCUMENTS: SampleDocument[] = [
    {
        name: "Bike hire handbook",
        text: `Harbour Bikes: staff handbook

Opening hours. The shop opens at 08:30 from Monday to Friday and at 09:00 at weekends. In winter, from November to February, we close at 17:00. In summer we close at 20:00. The last bike goes out one hour before closing.

Booking. Customers can book online up to 60 days ahead. A booking is held for 30 minutes after the start time. After that the bike goes back on the floor and the booking counts as a no-show. Groups of more than eight people must book by phone, because we need to check that enough helmets are ready.

Prices. A city bike costs 6 euros an hour or 24 euros a day. An electric bike costs 11 euros an hour or 45 euros a day. Children's bikes are free with a paying adult. Bringing a bike back after the agreed time adds 4 euros for each half hour.

Deposits. We take a deposit of 50 euros for a city bike and 150 euros for an electric bike. It is blocked on the customer's card, not charged, and it is released within three working days of return. We do not take cash deposits.

Cancelling. A customer who cancels at least 24 hours before the start gets the full amount back. Between 24 hours and 2 hours before the start we return half. Later than that, and for no-shows, we return nothing. If we cancel because of a storm warning, the customer always gets everything back.

Damage. Normal wear is our cost. Punctures are also our cost: tell the customer to call and we will bring a new wheel. For a lost key the customer pays 25 euros. For a stolen bike the customer pays the deposit, as long as the bike was locked to something fixed. If it was not locked, the customer pays the full value of the bike.

Electric bikes. A full battery lasts about 70 kilometres on flat roads and about 40 kilometres in the hills. Charging from empty takes four and a half hours. Never charge a battery that is wet or colder than 5 degrees. If the display shows E-17, the motor is too hot: switch it off and wait ten minutes. If it shows E-22, the battery is not seated properly: take it out and click it back in. If it shows E-31, take the bike out of service and call the workshop.

Safety check. Before each hire, squeeze both brakes, spin both wheels, check that the saddle clamp is tight and ring the bell. Tyres on city bikes should be at 4 bar and tyres on electric bikes at 5 bar. Every bike has a full service every 500 kilometres or every three months, whichever comes first.

Helmets. Helmets are free and optional for adults. Children under 12 must wear one. A helmet that has been in a crash is thrown away, even if it looks fine, because the foam inside only works once.

Lost property. Items left in baskets go in the blue box behind the counter. We keep them for four weeks. After that, clothes go to the charity shop on Mill Street and electronics go to the police station.`,
        questions: [
            { question: "What does E-22 mean?", answer: "the battery is not seated properly" },
            { question: "How far can an electric bike go on one battery?", answer: "about 70 kilometres on flat roads" },
            { question: "Do I get my money back if I cancel a day before?", answer: "cancels at least 24 hours before the start gets the full amount back" },
            { question: "What is the fee for returning late?", answer: "adds 4 euros for each half hour" },
            { question: "How big is the deposit for an electric bike?", answer: "150 euros for an electric bike" },
            { question: "What tyre pressure do city bikes need?", answer: "Tyres on city bikes should be at 4 bar" },
            { question: "Does a child need a helmet?", answer: "Children under 12 must wear one" },
            { question: "Who pays when a bike is stolen?", answer: "For a stolen bike the customer pays the deposit" },
            { question: "How long are forgotten things stored?", answer: "We keep them for four weeks" },
            { question: "How often are bikes serviced?", answer: "a full service every 500 kilometres or every three months" },
        ],
    },
    {
        name: "Payments API notes",
        text: `Tallypay API: notes for developers

Authentication. Send your secret key in the Authorization header of every request. Test keys start with tk_test and live keys start with tk_live. Test keys never move real money. If a key leaks, revoke it in the dashboard: the old key stops working within one minute.

Creating a payment. Send a POST request to /v2/payments with an amount, a currency and a customer. Amounts are whole numbers in the smallest unit of the currency, so 10.50 euros is 1050. The response has a status of pending. The payment is final only when the status becomes settled, which usually takes a few seconds for cards and up to two days for bank transfers.

Idempotency. Networks fail, and clients retry. Send a unique value in the Idempotency-Key header and we will process the payment once, however many times the request arrives. Keys are remembered for 24 hours. Sending the same key with a different body returns error 409.

Rate limits. Live accounts may send 100 requests per second and test accounts 25. Above that you get error 429. Read the Retry-After header, wait that many seconds and try again. Do not retry at once in a loop, because rejected requests count towards the limit too.

Errors. Error 402 means that the bank declined the card. Show the customer a clear message and ask for another card. Error 422 means that a field is missing or has the wrong type, and the response lists which one. Error 503 means that we are down for maintenance. Check the status page before you open a ticket.

Webhooks. We send an event to your server when a payment changes. Your server must answer with status 200 within 10 seconds. If it does not, we send the event again, up to eight times over three days. Events can arrive twice or out of order, so store the event ID and ignore the ones you have seen. Verify the signature header before you trust the content.

Refunds. You can give back all or part of a settled payment within 180 days. A refund costs nothing, but the original processing fee is not returned. The money reaches the customer in five to ten working days. A payment that is still pending cannot be refunded; void it instead.

Disputes. When a customer disputes a payment with the bank, we take the amount from your balance and add a charge of 15 euros. You have seven days to send evidence. If you win, both the amount and the charge come back to you.

Versions. The version is part of the address. Version 1 will be switched off on 31 March. Version 2 adds partial refunds and changes dates to UTC. We announce breaking changes six months ahead.`,
        questions: [
            { question: "What does error 429 mean?", answer: "Above that you get error 429" },
            { question: "How do I avoid charging a customer twice?", answer: "Send a unique value in the Idempotency-Key header" },
            { question: "How long does refunding take?", answer: "The money reaches the customer in five to ten working days" },
            { question: "How quickly must my webhook respond?", answer: "Your server must answer with status 200 within 10 seconds" },
            { question: "How do I send 10.50 euros?", answer: "so 10.50 euros is 1050" },
            { question: "What should I do if my secret key is stolen?", answer: "revoke it in the dashboard" },
            { question: "When does version 1 stop working?", answer: "Version 1 will be switched off on 31 March" },
            { question: "Why was the card declined with error 402?", answer: "Error 402 means that the bank declined the card" },
            { question: "Can I cancel a pending payment?", answer: "A payment that is still pending cannot be refunded; void it instead" },
            { question: "How much does a dispute cost me?", answer: "add a charge of 15 euros" },
        ],
    },
];
