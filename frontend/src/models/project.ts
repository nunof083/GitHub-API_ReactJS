export class Project {
    constructor(
        public id: string,
        public name: string,
        public minMember: number,
        public maxMember: number,
        public organisation: string,
        public pubUrl: string,
        public idGroup?: string
    ) {}
}

