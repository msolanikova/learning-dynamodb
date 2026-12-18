import {DynamoDBDocumentClient, GetCommand, QueryCommand, ScanCommand} from "@aws-sdk/lib-dynamodb";
import {dynamoClient} from "../utils/dynamo-config";
import {Voucher} from "../entities/Voucher";
import {VoucherType} from "../entities/VoucherType";
import {Status} from "../entities/Status";

export class VoucherSearchRepository {
    private documentClient: DynamoDBDocumentClient;

    constructor() {
        this.documentClient = dynamoClient();
    }

    getAllVouchers() {
        let params = {
            Select: "ALL_ATTRIBUTES" as const,
            TableName: "vouchers",
            FilterExpression: "itemType = :details",
            ExpressionAttributeValues: {
                ':details': "details"
            }
        };
        return this.documentClient.send(new ScanCommand(params));
    }

    getVoucher(uuid: string) {
        let params = {
            TableName: "vouchers",
            Key: {
                uuid: uuid,
                itemType: 'details'
            }
        };
        return this.documentClient.send(new GetCommand(params))
            .then(data => {
                if(data.Item == null) {
                    throw new Error("Data not found");
                }
                let voucher = data.Item as Voucher;
                return voucher;
            });
    }

    getVouchersByType(voucherType: VoucherType) {
        let params = {
            Select: "ALL_ATTRIBUTES" as const,
            TableName: "vouchers",
            FilterExpression : 'voucherType = :voucherType',
            ExpressionAttributeValues : {
                ':voucherType' : voucherType
            }
        };
        return this.documentClient.send(new ScanCommand(params));
    }

    countAllVouchers() {
        let params = {
            Select: "COUNT" as const,
            TableName: "vouchers"
        };
        return this.documentClient.send(new ScanCommand(params));
    }

    getVouchersByCode(code: string) {
        let params = {
            Select: "ALL_ATTRIBUTES" as const,
            TableName: "vouchers",
            IndexName: "codes",
            KeyConditionExpression: 'code = :code',
            FilterExpression: 'itemType = :details',
            ExpressionAttributeValues: {
                ':code': code,
                ':details': 'details'
            }
        };
        return this.documentClient.send(new QueryCommand(params))
            .then(data => {
                if(data.Items.length == 0) {
                    throw new Error(`Could not find voucher with code [${code}]`);
                }
                /*if(data.Items.length > 1) {
                    throw new Error(`More than 1 vouchers found with code [${code}]`);
                }*/
                return data;
            });
    }

    getVouchersByStatusAndSession(status: Status, session: string) {
        let params = {
            Select: "ALL_ATTRIBUTES" as const,
            TableName: "vouchers",
            FilterExpression : 'voucherStatus.sessionId = :ses AND voucherStatus.voucherStatus = :st ',
            ExpressionAttributeValues : {
                ':ses' : session,
                ':st': status
            }
        };

        return this.documentClient.send(new ScanCommand(params))
            .then(data => {
                if(data.Items.length == 0) {
                    throw new Error(`Could not find voucher with status ${status} and session ${session}`);
                }
                return data;
            });
    }

}