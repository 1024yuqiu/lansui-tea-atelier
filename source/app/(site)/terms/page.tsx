import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/ui';
export const metadata:Metadata={title:'用户协议',description:'岚穗茶序演示网站的使用范围、演示说明与信息提交约定。'};
export default function Terms(){return <><PageIntro crumb="用户协议" title="演示站使用约定">更新日期：2026 年 11 月 9 日 / 使用前请了解本站范围</PageIntro><article className="container policy-page"><h2>演示用途</h2><p>本站为作品集演示，品牌、产品与数据均为虚构，与任何真实企业无关。产品名称、包装、茶事空间、活动、产区设定与合作流程仅用于展示内容组织与交互能力，不构成真实报价、预约、交易、供货、产地认证或商业承诺。</p><h2>如何体验</h2><p>你可以浏览产品与资讯、下载演示资料，并使用虚构称呼及明显虚构的联系方式体验留言提交。后台账号仅用于演示管理功能。请勿上传他人资料、侵权素材、违法内容或敏感个人信息。</p><h2>内容与素材</h2><p>本站插画和包装图形由项目代码绘制，均为演示设定。字体、图标与软件依赖按照相应开源许可证使用。演示内容不含产品功效或健康承诺，不提供购买建议或健康建议。</p><h2>信息保存与删除</h2><p>提交表单前须主动勾选同意<Link href="/privacy">《隐私政策》</Link>。留言仅在本项目内用于演示管理流程，你可以申请更正或删除，具体保存期限与申请方式见隐私政策。</p><h2>实际业务使用</h2><p>本版本无在线支付、发货或正式预约服务。真实业务应另行核实品牌权利、经营资质、产品信息、适用协议与部署条件，不能把演示资料直接作为真实企业证明。</p><p className="policy-notice">继续浏览无需同意信息收集；只有你主动提交留言时，才会按隐私政策保存所填信息。</p></article></>;}
