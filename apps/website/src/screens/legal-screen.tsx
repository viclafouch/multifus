import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react'
import { Trans } from '@lingui/react/macro'
import type { PageScreenProps } from '@/@types/screen'
import { Band } from '@/components/band'
import { OutLink } from '@/components/out-link'
import { PageHead } from '@/components/page-head'
import { Prose } from '@/components/prose'
import { ProseBlock } from '@/components/prose-block'
import {
  ANKAMA,
  APTABASE,
  APTABASE_PRIVACY,
  AUTHOR,
  AUTHOR_CODE,
  FOLD_ANCHOR,
  GAME,
  OFFICIAL_DOMAIN,
  REPOSITORY,
  REPOSITORY_ADDRESS,
  VERCEL,
  VERCEL_ADDRESS,
  VERCEL_ANALYTICS,
  VERCEL_NAME,
  VERCEL_SPEED_INSIGHTS
} from '@/constants/site'

const PUBLISHER_TITLE = msg`Qui publie le site`

const HOSTING_TITLE = msg`Qui l’héberge`

const PRIVACY_TITLE = msg`Ce que le site garde de vous`

const SOFTWARE_TITLE = msg`Ce que le logiciel envoie`

const MARKS_TITLE = msg`Les marques qui ne sont pas les nôtres`

type LegalScreenProps = PageScreenProps

export const LegalScreen = ({ page }: LegalScreenProps) => {
  const { i18n } = useLingui()

  return (
    <>
      <Band id={FOLD_ANCHOR} className="pt-rest-sm pb-8">
        <PageHead page={page} />
      </Band>
      <Band className="reveal gap-8 pb-rest-lg">
        <ProseBlock level={2} title={i18n._(PUBLISHER_TITLE)}>
          <Prose isWide>
            <Trans>
              Multifus est publié par{' '}
              <OutLink isInline href={AUTHOR_CODE}>
                viclafouch
              </OutLink>
              , un particulier, à titre personnel, hors de toute société, et
              sans rien vendre. Son identité est connue de l’hébergeur, comme la
              loi le demande.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              On lui écrit sur son{' '}
              <OutLink isInline href={AUTHOR}>
                compte X
              </OutLink>
              , et nulle part ailleurs. C’est par là que passent une erreur du
              comparatif et une faute de traduction.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              Le{' '}
              <OutLink isInline href={REPOSITORY}>
                code du site
              </OutLink>{' '}
              est public, mais pas libre : copier le site, ses textes ou son
              code est interdit sans l’accord écrit de viclafouch.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              Le site n’existe qu’à l’adresse {OFFICIAL_DOMAIN}, et Multifus ne
              se télécharge que sur{' '}
              <OutLink isInline href={REPOSITORY}>
                {REPOSITORY_ADDRESS}
              </OutLink>
              . Une copie publiée à une autre adresse n’est pas de viclafouch,
              et son bouton de téléchargement peut mener à un faux Multifus.
            </Trans>
          </Prose>
        </ProseBlock>
        <ProseBlock level={2} title={i18n._(HOSTING_TITLE)}>
          <Prose isWide>
            <Trans>
              Le site est hébergé par{' '}
              <OutLink isInline href={VERCEL}>
                {VERCEL_NAME}
              </OutLink>
              , {VERCEL_ADDRESS}, aux États-Unis.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              Les pages sont construites à l’avance et servies telles quelles,
              sans base de données et sans compte.
            </Trans>
          </Prose>
        </ProseBlock>
        <ProseBlock level={2} title={i18n._(PRIVACY_TITLE)}>
          <Prose isWide>
            <Trans>
              Aucun cookie n’est posé, ni par le site, ni par la mesure
              d’audience. Il n’y a donc rien à accepter.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              Votre navigateur ne garde qu’une chose : que la proposition de
              lire le site dans votre langue vous a déjà été montrée. Elle ne
              quitte pas votre machine, et vider les données du site l’efface.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              L’audience est comptée sans vous nommer.{' '}
              <OutLink isInline href={VERCEL_ANALYTICS}>
                Vercel Analytics
              </OutLink>{' '}
              compte les pages vues et les téléchargements, sans identifiant,
              sans profil, et sans vous suivre d’un site à l’autre.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              La vitesse des pages est mesurée de la même manière.{' '}
              <OutLink isInline href={VERCEL_SPEED_INSIGHTS}>
                Vercel Speed Insights
              </OutLink>{' '}
              relève le temps d’affichage d’une page chez vous, sans identifiant
              et sans profil.
            </Trans>
          </Prose>
        </ProseBlock>
        <ProseBlock level={2} title={i18n._(SOFTWARE_TITLE)}>
          <Prose isWide>
            <Trans>
              Multifus envoie deux mesures par session, une à l’ouverture et une
              à la fermeture. La case « Partager des statistiques d’usage »,
              dans l’écran Réglages, les coupe, et rien ne part plus.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              Ce qui part : le système, la version de Multifus, la langue de la
              machine, les cases que vous avez cochées, le nombre de vos
              personnages et leurs classes, et les compteurs de la session,
              comme le nombre de bascules de fenêtre.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              Ce qui ne part jamais : un pseudo, le texte d’un message, un
              fichier du jeu, votre configuration, et rien qui vous nomme. Une
              panique envoie le nom du fichier et la ligne, jamais son message.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              Ces mesures sont gardées par{' '}
              <OutLink isInline href={APTABASE}>
                Aptabase
              </OutLink>
              , dans l’Union européenne, sans cookie, sans identifiant qui vous
              suive d’une session à l’autre, et sans garder votre adresse IP. Sa{' '}
              <OutLink isInline href={APTABASE_PRIVACY}>
                politique de confidentialité
              </OutLink>{' '}
              le dit en entier.
            </Trans>
          </Prose>
        </ProseBlock>
        <ProseBlock level={2} title={i18n._(MARKS_TITLE)}>
          <Prose isWide>
            <Trans>
              Dofus, Dofus Retro et Ankama appartiennent à{' '}
              <OutLink isInline href={ANKAMA}>
                Ankama Games
              </OutLink>
              . Les images et les vidéos du site viennent du{' '}
              <OutLink isInline href={GAME}>
                jeu
              </OutLink>{' '}
              et restent à eux.
            </Trans>
          </Prose>
          <Prose isWide>
            <Trans>
              Multifus n’a aucun lien avec Ankama : ni partenariat, ni
              approbation, ni soutien d’aucune sorte.
            </Trans>
          </Prose>
        </ProseBlock>
      </Band>
    </>
  )
}
