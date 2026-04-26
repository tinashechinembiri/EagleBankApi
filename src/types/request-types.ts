interface UserRequest {
    name: string,
    address: Address, 
    phone: string| undefined, 
    email: string

}

interface BankAccountRequest {
name: string, 
accountType: string // change to enum later
}

interface CreateTransactionRequest { 
    amount: number
    currency: string // change to enum 
    type: string // change to enum
}

interface Address{
    line1: string, 
    line2: string | undefined, 
    line3: string| undefined, 
    town: string,
    county: string, 
    postcode: string
}