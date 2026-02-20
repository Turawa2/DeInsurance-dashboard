import { createAppKit } from '@reown/appkit/react'
import { EthersAdapter } from '@reown/appkit-adapter-ethers'
import { sepolia } from '@reown/appkit/networks'

// 1. Get projectId
const projectId = '9f2ef23bfac58b8168fe60e9a85026a6'

// 2. Set the networks
const networks = [sepolia]

// 3. Create a metadata object - optional
const metadata = {
    name: 'DeInsure Dashboard',
    description: 'Decentralized Insurance Dashboard',
    url: 'http://localhost:8080', // origin must match your domain & subdomain
    icons: ['https://avatars.mywebsite.com/']
}

// 4. Create the AppKit instance
export const appKit = createAppKit({
    adapters: [new EthersAdapter()],
    networks,
    metadata,
    projectId,
    features: {
        analytics: true // Optional - defaults to your Cloud configuration
    }
})
